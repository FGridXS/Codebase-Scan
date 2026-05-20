import * as fs from 'fs';
import * as path from 'path';
import { ScanType, SecurityIssue, StaticRule } from '../models/types';
import { CSHARP_RULES, CSHARP_EXTENSIONS, getFileComplexityIssues } from '../scanners/csharpScanner';
import { ANGULAR_RULES, ANGULAR_EXTENSIONS, getAngularComplexityIssues } from '../scanners/angularScanner';
import { APPSETTINGS_RULES, APPSETTINGS_EXTENSIONS, isAppSettingsFile } from '../scanners/appsettingsScanner';
import { v4 as uuidv4 } from 'uuid';

const EXCLUDED_DIRS = new Set([
  'node_modules', 'bin', 'obj', '.git', '.vs', 'dist', 'build',
  'coverage', '.angular', 'wwwroot', 'packages', '.nuget', 'migrations',
  '__pycache__', '.vscode', '.idea',
]);

export function collectFiles(folderPath: string, scanType: ScanType, maxFileSizeKb: number): string[] {
  const extensions = scanType === 'csharp' ? CSHARP_EXTENSIONS : ANGULAR_EXTENSIONS;
  const results: string[] = [];

  function walk(dir: string) {
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      if (EXCLUDED_DIRS.has(entry.name)) continue;

      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();

        const isConfig = scanType === 'csharp'
          && APPSETTINGS_EXTENSIONS.includes(ext)
          && isAppSettingsFile(entry.name);

        if (!extensions.includes(ext) && !isConfig) continue;

        try {
          const stat = fs.statSync(fullPath);
          if (stat.size / 1024 > maxFileSizeKb) continue;
          results.push(fullPath);
        } catch {
          // skip unreadable files
        }
      }
    }
  }

  walk(folderPath);
  return results;
}

export function runStaticAnalysis(
  filePath: string,
  content: string,
  scanType: ScanType,
  includeComplexity: boolean,
  basePath: string
): SecurityIssue[] {
  const fileName = path.basename(filePath);
  const rules: StaticRule[] =
    scanType === 'csharp' && isAppSettingsFile(fileName)
      ? APPSETTINGS_RULES
      : scanType === 'csharp'
        ? CSHARP_RULES
        : ANGULAR_RULES;

  const lines = content.split('\n');
  const issues: SecurityIssue[] = [];
  const relativePath = path.relative(basePath, filePath).replace(/\\/g, '/');

  for (const rule of rules) {
    if (!includeComplexity && rule.category === 'Complexity') continue;

    // ── File-level rules (e.g. "has X but lacks Y") ──────────────────────────
    if (rule.fileLevel) {
      if (!rule.pattern.test(content)) continue;
      if (rule.absentPattern && rule.absentPattern.test(content)) continue;

      // Point to the first line that matched the trigger pattern
      const matchLine = lines.findIndex(l => rule.pattern.test(l));
      const snippetStart = Math.max(0, matchLine - 2);
      const snippetEnd   = Math.min(lines.length - 1, matchLine + 2);

      issues.push({
        id: uuidv4(),
        file: filePath,
        relativePath,
        line: matchLine >= 0 ? matchLine + 1 : 1,
        severity: rule.severity,
        category: rule.category,
        title: rule.title,
        description: rule.description,
        codeSnippet: matchLine >= 0
          ? lines.slice(snippetStart, snippetEnd + 1).join('\n')
          : undefined,
        recommendation: rule.recommendation,
        cweId: rule.cweId,
        owaspCategory: rule.owaspCategory,
        source: 'static',
      });
      continue;
    }

    // ── Per-line rules ────────────────────────────────────────────────────────
    // QUAL-004: removed the early `break` so every matching line is reported.
    for (let i = 0; i < lines.length; i++) {
      if (!rule.pattern.test(lines[i])) continue;

      const snippetStart = Math.max(0, i - 2);
      const snippetEnd   = Math.min(lines.length - 1, i + 2);

      issues.push({
        id: uuidv4(),
        file: filePath,
        relativePath,
        line: i + 1,
        severity: rule.severity,
        category: rule.category,
        title: rule.title,
        description: rule.description,
        codeSnippet: lines.slice(snippetStart, snippetEnd + 1).join('\n'),
        recommendation: rule.recommendation,
        cweId: rule.cweId,
        owaspCategory: rule.owaspCategory,
        source: 'static',
      });
    }
  }

  if (includeComplexity) {
    const complexityIssues = scanType === 'csharp'
      ? getFileComplexityIssues(lines, filePath)
      : getAngularComplexityIssues(lines, filePath);

    for (const ci of complexityIssues) {
      issues.push({
        id: uuidv4(),
        file: filePath,
        relativePath,
        line: ci.line,
        severity: ci.severity,
        category: 'Complexity',
        title: ci.title,
        description: ci.description,
        recommendation: ci.recommendation,
        source: 'complexity',
      });
    }
  }

  return issues;
}

export function readFileSafe(filePath: string): string | null {
  try {
    return fs.readFileSync(filePath, 'utf-8');
  } catch {
    return null;
  }
}

export function extractCodeChunkForAi(content: string, maxChars = 3000): string {
  if (content.length <= maxChars) return content;
  const half = Math.floor(maxChars / 2);
  return content.slice(0, half) + '\n// ... (truncated) ...\n' + content.slice(content.length - half);
}
