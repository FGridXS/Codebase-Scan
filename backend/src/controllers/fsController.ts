import { Request, Response } from 'express';
import * as fs from 'fs';
import { windowsToFsPath, parentDisplayPath, isPathAllowed } from '../utils/pathUtils';

// Directories too noisy / irrelevant to show in the browser
const SKIP_DIRS = new Set([
  'node_modules', '$recycle.bin', 'system volume information',
  'windows', 'program files', 'program files (x86)', 'programdata',
  'recovery', 'config.msi', 'msocache', 'onedrivetemp',
]);

/** Detect mounted/accessible drives */
function getDrives(): string[] {
  if (process.platform === 'win32') {
    const drives: string[] = [];
    for (let c = 65; c <= 90; c++) {
      const d = `${String.fromCharCode(c)}:\\`;
      try { fs.accessSync(d); drives.push(d); } catch { /* not present */ }
    }
    return drives;
  }
  // Docker on Windows: drives mounted at /mnt/<letter>
  const drives: string[] = [];
  for (let c = 97; c <= 122; c++) {
    const mnt = `/mnt/${String.fromCharCode(c)}`;
    try {
      if (fs.statSync(mnt).isDirectory() && fs.readdirSync(mnt).length > 0) {
        drives.push(`${String.fromCharCode(c - 32)}:\\`);
      }
    } catch { /* not mounted */ }
  }
  return drives.length ? drives : ['C:\\', 'D:\\'];
}

// ─── Controller ───────────────────────────────────────────────────────────────

export function listDirectory(req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');

  const requested = ((req.query.path as string) ?? '').trim();

  // Empty path → return drive list
  if (!requested) {
    return res.json({ path: '', parent: null, dirs: [], drives: getDrives() });
  }

  const fsPath = windowsToFsPath(requested);

  // SEC-001: enforce path boundary before any filesystem access
  if (!isPathAllowed(fsPath)) {
    return res.status(403).json({ error: 'Access to this path is not permitted.' });
  }

  if (!fs.existsSync(fsPath)) {
    return res.status(404).json({ error: `Path not found: "${requested}"` });
  }

  try {
    const entries = fs.readdirSync(fsPath, { withFileTypes: true });
    const dirs = entries
      .filter(e => e.isDirectory() && !SKIP_DIRS.has(e.name.toLowerCase()) && !e.name.startsWith('.'))
      .map(e => e.name)
      .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    res.json({
      path: requested,
      parent: parentDisplayPath(requested),
      dirs,
      drives: null,
    });
  } catch (err: unknown) {
    // SEC-007: log internally, return generic message
    console.error('[fsController] listDirectory error:', (err as Error).message);
    res.status(500).json({ error: 'Failed to list directory.' });
  }
}
