import { Request, Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { ScanConfig, ScanResult, ScanProgress, SecurityIssue, ScanSummary } from '../models/types';
import { collectFiles, runStaticAnalysis, readFileSafe, extractCodeChunkForAi } from '../services/fileScanner';
import { analyzeFileWithAi, testLmStudioConnection } from '../services/aiAnalyzer';
import { resolveFolderPath, isPathAllowed } from '../utils/pathUtils';

// ── Constants ─────────────────────────────────────────────────────────────────

const MAX_STORED_RESULTS = 50;
const MAX_FILE_SIZE_KB   = 2048;
const MAX_AI_FILES       = 30;

/** Exact hostnames always allowed for the AI/LM Studio URL. */
const ALLOWED_AI_HOSTNAMES = new Set([
  'localhost',
  'host.docker.internal',
]);

const VALID_SCAN_TYPES = new Set(['csharp', 'angular']);

// ── In-memory scan store (single-user local tool) ─────────────────────────────

const activeScanListeners = new Map<string, Response[]>();
const scanResults         = new Map<string, ScanResult>();

// ── Helpers ───────────────────────────────────────────────────────────────────

function sendSseEvent(scanId: string, event: ScanProgress) {
  const listeners = activeScanListeners.get(scanId) || [];
  const data = `data: ${JSON.stringify(event)}\n\n`;
  for (const res of listeners) {
    try { res.write(data); } catch {}
  }
}

function completeSseStream(scanId: string) {
  const listeners = activeScanListeners.get(scanId) || [];
  for (const res of listeners) {
    try { res.end(); } catch {}
  }
  activeScanListeners.delete(scanId);
}

function buildSummary(issues: SecurityIssue[]): ScanSummary {
  return issues.reduce(
    (acc, issue) => {
      acc[issue.severity]++;
      acc.total++;
      return acc;
    },
    { critical: 0, high: 0, medium: 0, low: 0, info: 0, total: 0 }
  );
}

/** SEC-005: evict oldest result when the store exceeds the cap. */
function storeResult(scanId: string, result: ScanResult) {
  if (scanResults.size >= MAX_STORED_RESULTS) {
    const oldestKey = scanResults.keys().next().value;
    if (oldestKey) scanResults.delete(oldestKey);
  }
  scanResults.set(scanId, result);
}

/** Returns true for loopback and RFC 1918 private addresses. */
function isPrivateOrLoopback(hostname: string): boolean {
  if (/^127\./.test(hostname)) return true;          // 127.0.0.0/8
  if (/^10\./.test(hostname)) return true;            // 10.0.0.0/8
  if (/^192\.168\./.test(hostname)) return true;      // 192.168.0.0/16
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(hostname)) return true; // 172.16-31.x
  if (hostname === '::1') return true;                // IPv6 loopback
  return false;
}

/**
 * SEC-002: validate that the AI service URL targets only local/private hosts.
 * Blocks public IPs, cloud metadata endpoints (169.254.x.x), and external hostnames.
 * Throws on invalid or disallowed URLs.
 */
function validateAiUrl(raw: string): void {
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`Invalid AI URL: "${raw}"`);
  }
  const host = parsed.hostname.toLowerCase();
  if (ALLOWED_AI_HOSTNAMES.has(host) || isPrivateOrLoopback(host)) return;
  throw new Error(
    `AI URL host "${host}" is not allowed. ` +
    `Only localhost, host.docker.internal, and private network addresses are permitted.`
  );
}

/**
 * SEC-006: validate and sanitise the incoming ScanConfig.
 * Returns a clean config or throws a descriptive error.
 */
function validateScanConfig(body: unknown): ScanConfig {
  if (!body || typeof body !== 'object') throw new Error('Request body must be a JSON object.');
  const b = body as Record<string, unknown>;

  if (typeof b.folderPath !== 'string' || !b.folderPath.trim()) {
    throw new Error('folderPath is required.');
  }
  if (typeof b.scanType !== 'string' || !VALID_SCAN_TYPES.has(b.scanType)) {
    throw new Error(`scanType must be one of: ${[...VALID_SCAN_TYPES].join(', ')}.`);
  }

  const maxFileSizeKb =
    typeof b.maxFileSizeKb === 'number' && b.maxFileSizeKb > 0
      ? Math.min(b.maxFileSizeKb, MAX_FILE_SIZE_KB) // QUAL-005: hard cap
      : 500;

  const lmStudioUrl =
    typeof b.lmStudioUrl === 'string' && b.lmStudioUrl.trim()
      ? b.lmStudioUrl.trim()
      : 'http://localhost:1234';

  const modelName =
    typeof b.modelName === 'string' && b.modelName.trim()
      ? b.modelName.trim().slice(0, 100)
      : 'qwen3.5-0.8b';

  // SEC-002: validate SSRF-sensitive URL before storing in config
  if (b.useAiAnalysis === true) {
    validateAiUrl(lmStudioUrl);
  }

  return {
    folderPath:        b.folderPath.trim(),
    scanType:          b.scanType as 'csharp' | 'angular',
    includeComplexity: b.includeComplexity === true,
    useAiAnalysis:     b.useAiAnalysis === true,
    maxFileSizeKb,
    lmStudioUrl,
    modelName,
  };
}

// ── Route handlers ────────────────────────────────────────────────────────────

export async function startScan(req: Request, res: Response) {
  let config: ScanConfig;
  try {
    config = validateScanConfig(req.body);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }

  const { displayPath, fsPath } = resolveFolderPath(config.folderPath);
  config.folderPath = fsPath;

  // SEC-001: enforce path boundary
  if (!isPathAllowed(fsPath)) {
    return res.status(403).json({ error: 'Access to this path is not permitted.' });
  }

  if (!fs.existsSync(fsPath)) {
    const hint =
      process.platform !== 'win32' && config.folderPath.match(/^[A-Za-z]:/)
        ? ` (Docker tip: drive ${displayPath[0].toUpperCase()}: must be mounted in docker-compose.yml)`
        : '';
    return res.status(400).json({ error: `Folder not found: "${displayPath}"${hint}` });
  }

  const stat = fs.statSync(fsPath);
  if (!stat.isDirectory()) {
    return res.status(400).json({ error: `"${displayPath}" is a file, not a folder.` });
  }

  const scanId    = uuidv4();
  const startTime = new Date().toISOString();

  res.json({ scanId });

  runScan(scanId, config, startTime).catch((err) => {
    console.error(`[Scan ${scanId}] Fatal error:`, err.message);
    sendSseEvent(scanId, {
      scanId,
      status: 'error',
      progress: 0,
      filesProcessed: 0,
      totalFiles: 0,
      issuesFound: 0,
      error: 'An internal error occurred during the scan.',
    });
    completeSseStream(scanId);
  });
}

// ── Core scan logic (extracted from startScan for SRP) ────────────────────────

async function runStaticPhase(
  scanId: string,
  config: ScanConfig,
  files: string[]
): Promise<{ issues: SecurityIssue[]; filesProcessed: number; skippedFiles: number }> {
  const allIssues: SecurityIssue[] = [];
  let filesProcessed = 0;
  let skippedFiles   = 0;

  for (const filePath of files) {
    const content = readFileSafe(filePath);
    if (!content) { skippedFiles++; continue; }

    const fileIssues = runStaticAnalysis(
      filePath,
      content,
      config.scanType,
      config.includeComplexity,
      config.folderPath
    );
    allIssues.push(...fileIssues);
    filesProcessed++;

    const progress = config.useAiAnalysis
      ? Math.floor((filesProcessed / files.length) * 50)
      : Math.floor((filesProcessed / files.length) * 100);

    sendSseEvent(scanId, {
      scanId,
      status: 'scanning',
      currentFile: path.relative(config.folderPath, filePath).replace(/\\/g, '/'),
      progress,
      filesProcessed,
      totalFiles: files.length,
      issuesFound: allIssues.length,
      message: `Scanning: ${path.basename(filePath)}`,
    });
  }

  return { issues: allIssues, filesProcessed, skippedFiles };
}

async function runAiPhase(
  scanId: string,
  config: ScanConfig,
  files: string[],
  staticFilesProcessed: number
): Promise<SecurityIssue[]> {
  const aiFiles   = files.slice(0, MAX_AI_FILES);
  const aiIssues: SecurityIssue[] = [];
  let aiProcessed = 0;

  for (const filePath of aiFiles) {
    const content = readFileSafe(filePath);
    if (!content) continue;

    const chunk = extractCodeChunkForAi(content, 2500);
    try {
      const issues = await analyzeFileWithAi(
        filePath,
        chunk,
        config.scanType,
        config.lmStudioUrl,
        config.modelName,
        config.folderPath
      );
      aiIssues.push(...issues);
    } catch (err: any) {
      console.warn(`[AI] Skipping ${path.basename(filePath)}: ${err.message}`);
    }

    aiProcessed++;
    sendSseEvent(scanId, {
      scanId,
      status: 'ai_analysis',
      currentFile: path.relative(config.folderPath, filePath).replace(/\\/g, '/'),
      progress: 50 + Math.floor((aiProcessed / aiFiles.length) * 50),
      filesProcessed: staticFilesProcessed + aiProcessed,
      totalFiles: files.length,
      issuesFound: aiIssues.length,
      message: `AI analyzing: ${path.basename(filePath)}`,
    });
  }

  return aiIssues;
}

async function runScan(scanId: string, config: ScanConfig, startTime: string) {
  sendSseEvent(scanId, {
    scanId, status: 'initializing', progress: 0,
    filesProcessed: 0, totalFiles: 0, issuesFound: 0, message: 'Collecting files...',
  });

  const files      = collectFiles(config.folderPath, config.scanType, config.maxFileSizeKb);
  const totalFiles = files.length;

  if (totalFiles === 0) {
    const result: ScanResult = {
      id: scanId, scanType: config.scanType, folderPath: config.folderPath,
      startTime, endTime: new Date().toISOString(), durationMs: 0,
      totalFiles: 0, scannedFiles: 0, skippedFiles: 0,
      issues: [], summary: { critical: 0, high: 0, medium: 0, low: 0, info: 0, total: 0 }, topRisks: [],
    };
    storeResult(scanId, result);
    sendSseEvent(scanId, { scanId, status: 'complete', progress: 100, filesProcessed: 0, totalFiles: 0, issuesFound: 0, message: 'No files found.' });
    completeSseStream(scanId);
    return;
  }

  const { issues: staticIssues, filesProcessed, skippedFiles } =
    await runStaticPhase(scanId, config, files);

  const aiIssues = config.useAiAnalysis
    ? await runAiPhase(scanId, config, files, filesProcessed)
    : [];

  const allIssues = [...staticIssues, ...aiIssues];
  const endTime   = new Date().toISOString();
  const durationMs = new Date(endTime).getTime() - new Date(startTime).getTime();
  const summary   = buildSummary(allIssues);

  const severityOrder: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
  const sortedIssues = [...allIssues].sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  const result: ScanResult = {
    id: scanId, scanType: config.scanType, folderPath: config.folderPath,
    startTime, endTime, durationMs, totalFiles, scannedFiles: filesProcessed, skippedFiles,
    issues: sortedIssues, summary, topRisks: sortedIssues.slice(0, 10),
  };

  storeResult(scanId, result);

  sendSseEvent(scanId, {
    scanId, status: 'complete', progress: 100,
    filesProcessed, totalFiles, issuesFound: allIssues.length, message: 'Scan complete',
  });
  completeSseStream(scanId);
}

// ── Remaining route handlers ──────────────────────────────────────────────────

export function getScanProgress(req: Request, res: Response) {
  const { scanId } = req.params;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  // SEC-009: honour the configured CORS origin instead of wildcard
  const origin = req.headers.origin;
  const allowed = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173').split(',').map(o => o.trim());
  if (origin && allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.flushHeaders();

  if (scanResults.has(scanId)) {
    const result = scanResults.get(scanId)!;
    const doneEvent: ScanProgress = {
      scanId, status: 'complete', progress: 100,
      filesProcessed: result.scannedFiles, totalFiles: result.totalFiles,
      issuesFound: result.summary.total, message: 'Scan already complete',
    };
    res.write(`data: ${JSON.stringify(doneEvent)}\n\n`);
    res.end();
    return;
  }

  if (!activeScanListeners.has(scanId)) activeScanListeners.set(scanId, []);
  activeScanListeners.get(scanId)!.push(res);

  req.on('close', () => {
    const listeners = activeScanListeners.get(scanId) || [];
    const idx = listeners.indexOf(res);
    if (idx !== -1) listeners.splice(idx, 1);
  });
}

export function getScanResult(req: Request, res: Response) {
  const { scanId } = req.params;
  const result = scanResults.get(scanId);
  if (!result) {
    return res.status(404).json({ error: 'Scan result not found or scan still in progress.' });
  }
  res.json(result);
}

export async function checkAiConnection(req: Request, res: Response) {
  const { url, model } = req.query as { url?: string; model?: string };
  const lmUrl    = (url || 'http://localhost:1234').trim();
  const modelName = (model || 'qwen3.5-0.8b').trim().slice(0, 100);

  // SEC-002: validate SSRF-sensitive URL
  try {
    validateAiUrl(lmUrl);
  } catch (err: any) {
    return res.status(400).json({ connected: false, error: err.message });
  }

  const ok = await testLmStudioConnection(lmUrl, modelName);
  res.json({ connected: ok, url: lmUrl, model: modelName });
}

export function listScans(_req: Request, res: Response) {
  const list = Array.from(scanResults.values()).map(r => ({
    id: r.id,
    scanType: r.scanType,
    folderPath: r.folderPath,
    startTime: r.startTime,
    endTime: r.endTime,
    totalIssues: r.summary.total,
    critical: r.summary.critical,
    high: r.summary.high,
  }));
  res.json(list);
}
