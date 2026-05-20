import { ScanConfig, ScanProgress, ScanResult, ScanHistoryItem } from '../types';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3500/api';

export interface DirListing {
  path: string;
  parent: string | null;
  dirs: string[];
  drives: string[] | null;
}

export async function listDirectory(path: string): Promise<DirListing> {
  const res = await fetch(
    `${BASE_URL}/fs/list?path=${encodeURIComponent(path)}&t=${Date.now()}`,
    { cache: 'no-store' }
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Failed to list directory');
  }
  return res.json();
}

export async function browseFolder(): Promise<string | null> {
  // Cache-bust with timestamp so every click opens a fresh dialog
  const res = await fetch(`${BASE_URL}/browse/folder?t=${Date.now()}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Folder picker failed');
  const data = await res.json();
  return data.folderPath ?? null;
}

export async function startScan(config: ScanConfig): Promise<{ scanId: string }> {
  const res = await fetch(`${BASE_URL}/scan/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Failed to start scan');
  }
  return res.json();
}

export async function getScanResult(scanId: string): Promise<ScanResult> {
  const res = await fetch(`${BASE_URL}/scan/${scanId}/result`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Failed to fetch result');
  }
  return res.json();
}

export async function getScanHistory(): Promise<ScanHistoryItem[]> {
  const res = await fetch(`${BASE_URL}/scans`);
  if (!res.ok) return [];
  return res.json();
}

export async function checkAiConnection(url: string, model: string): Promise<boolean> {
  try {
    const res = await fetch(
      `${BASE_URL}/ai/check?url=${encodeURIComponent(url)}&model=${encodeURIComponent(model)}`
    );
    const data = await res.json();
    return data.connected === true;
  } catch {
    return false;
  }
}

export function subscribeScanProgress(
  scanId: string,
  onProgress: (event: ScanProgress) => void,
  onError: (err: Error) => void
): () => void {
  const es = new EventSource(`${BASE_URL}/scan/${scanId}/progress`);

  es.onmessage = (event) => {
    try {
      const data: ScanProgress = JSON.parse(event.data);
      onProgress(data);
      if (data.status === 'complete' || data.status === 'error') {
        es.close();
      }
    } catch (err) {
      onError(new Error('Failed to parse progress event'));
    }
  };

  es.onerror = () => {
    onError(new Error('Lost connection to scan progress stream'));
    es.close();
  };

  return () => es.close();
}
