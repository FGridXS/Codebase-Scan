import { useState, useRef, useCallback } from 'react';
import { ScanConfig, ScanProgress, ScanResult } from '../types';
import { startScan, getScanResult, subscribeScanProgress } from '../services/api';

export type ScanState = 'idle' | 'starting' | 'running' | 'complete' | 'error';

export function useScan() {
  const [scanState, setScanState] = useState<ScanState>('idle');
  const [progress, setProgress] = useState<ScanProgress | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  const runScan = useCallback(async (config: ScanConfig) => {
    setScanState('starting');
    setProgress(null);
    setResult(null);
    setError(null);

    try {
      const { scanId } = await startScan({
        ...config,
        folderPath: config.folderPath.trim(),
      });
      setScanState('running');

      unsubscribeRef.current = subscribeScanProgress(
        scanId,
        async (event) => {
          setProgress(event);
          if (event.status === 'complete') {
            setScanState('complete');
            try {
              const scanResult = await getScanResult(scanId);
              setResult(scanResult);
            } catch (err: any) {
              setError(`Scan completed but failed to load results: ${err.message}`);
              setScanState('error');
            }
          } else if (event.status === 'error') {
            setError(event.error || 'Scan failed with unknown error');
            setScanState('error');
          }
        },
        (err) => {
          setError(err.message);
          setScanState('error');
        }
      );
    } catch (err: any) {
      setError(err.message);
      setScanState('error');
    }
  }, []);

  const resetScan = useCallback(() => {
    unsubscribeRef.current?.();
    setScanState('idle');
    setProgress(null);
    setResult(null);
    setError(null);
  }, []);

  return { scanState, progress, result, error, runScan, resetScan };
}
