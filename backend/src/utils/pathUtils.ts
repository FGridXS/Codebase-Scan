import * as path from 'path';

/**
 * Translate a Windows-style path to the local filesystem path.
 * On Linux/Docker, Windows drives are mounted at /mnt/<letter>.
 * On native Windows, paths are normalised only.
 */
export function windowsToFsPath(displayPath: string): string {
  if (process.platform === 'win32') return path.normalize(displayPath);

  const m = displayPath.match(/^([A-Za-z]):[\\\/](.*)/s);
  if (m) {
    const rest = m[2].replace(/\\/g, '/');
    return `/mnt/${m[1].toLowerCase()}/${rest}`.replace(/\/\/+/g, '/');
  }
  const driveOnly = displayPath.match(/^([A-Za-z]):$/);
  if (driveOnly) return `/mnt/${driveOnly[1].toLowerCase()}/`;

  return displayPath;
}

/** Translate a Linux fs path back to a Windows display path. */
export function fsPathToDisplay(fsPath: string): string {
  if (process.platform === 'win32') return fsPath;
  const m = fsPath.match(/^\/mnt\/([a-z])\/(.*)/);
  if (m) return `${m[1].toUpperCase()}:\\${m[2].replace(/\//g, '\\')}`;
  return fsPath;
}

/** Return the parent display-path, or '' to signal the drive-list root. */
export function parentDisplayPath(displayPath: string): string {
  const p = displayPath.replace(/[/\\]+$/, '');
  if (/^[A-Za-z]:[/\\]?$/.test(p)) return '';
  const lastSep = Math.max(p.lastIndexOf('\\'), p.lastIndexOf('/'));
  if (lastSep < 0) return '';
  const parent = p.substring(0, lastSep);
  if (/^[A-Za-z]:$/.test(parent)) return parent + '\\';
  return parent;
}

/**
 * Resolve a raw folder path (possibly Windows-style) to both its
 * display form and its local filesystem form.
 */
export function resolveFolderPath(raw: string): { displayPath: string; fsPath: string } {
  const trimmed = raw.trim();
  const winMatch = trimmed.match(/^([A-Za-z]):[\\\/](.*)/s);
  if (winMatch) {
    const drive = winMatch[1].toLowerCase();
    const rest = winMatch[2].replace(/\\/g, '/');
    if (process.platform === 'win32') {
      return { displayPath: trimmed, fsPath: path.normalize(trimmed) };
    }
    const fsPath = `/mnt/${drive}/${rest}`.replace(/\/+/g, '/');
    return { displayPath: trimmed, fsPath };
  }
  return { displayPath: trimmed, fsPath: trimmed };
}

/**
 * Return the list of fs-path roots that the scanner is allowed to access.
 * Configured via the ALLOWED_SCAN_ROOTS env var (comma-separated display paths).
 * Empty list means unrestricted (acceptable for local dev on native Windows).
 */
export function getAllowedRoots(): string[] {
  const env = process.env.ALLOWED_SCAN_ROOTS;
  if (!env) return [];
  return env
    .split(',')
    .map(r => r.trim())
    .filter(Boolean)
    .map(r => path.normalize(windowsToFsPath(r)));
}

/**
 * Check whether a resolved fs-path is within an allowed root.
 * Always returns true when no roots are configured (local dev mode).
 */
export function isPathAllowed(fsPath: string): boolean {
  const roots = getAllowedRoots();
  if (roots.length === 0) return true;
  const normalised = path.normalize(fsPath);
  return roots.some(root => normalised.startsWith(root));
}
