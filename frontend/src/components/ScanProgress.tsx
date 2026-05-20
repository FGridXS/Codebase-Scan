import React from 'react';
import { ScanProgress as ScanProgressType } from '../types';

type ScanStateHook = 'idle' | 'starting' | 'running' | 'complete' | 'error';

interface Props {
  progress: ScanProgressType | null;
  scanState: ScanStateHook;
}

const statusLabels: Record<string, string> = {
  initializing: 'Initializing scan...',
  scanning: 'Running static analysis...',
  ai_analysis: 'AI deep analysis...',
  complete: 'Scan complete!',
  error: 'Scan failed',
};

export const ScanProgressPanel: React.FC<Props> = ({ progress, scanState }) => {
  if (scanState === 'idle') return null;

  const pct = progress?.progress ?? 0;
  const statusLabel = progress ? statusLabels[progress.status] || progress.status : 'Starting...';
  const isAi = progress?.status === 'ai_analysis';

  return (
    <div className="space-y-4">
      {/* Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {scanState === 'running' && (
            <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
          )}
          {scanState === 'complete' && <span className="text-green-400 text-lg">✓</span>}
          {scanState === 'error' && <span className="text-red-400 text-lg">✗</span>}
          <span className={`text-sm font-medium ${
            scanState === 'complete' ? 'text-green-400' :
            scanState === 'error' ? 'text-red-400' :
            isAi ? 'text-purple-400' : 'text-blue-400'
          }`}>
            {statusLabel}
          </span>
        </div>
        <span className="text-sm font-mono text-gray-400">{pct}%</span>
      </div>

      {/* Progress Bar */}
      <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            scanState === 'error' ? 'bg-red-500' :
            scanState === 'complete' ? 'bg-green-500' :
            isAi ? 'bg-gradient-to-r from-purple-600 to-blue-600' :
            'bg-gradient-to-r from-blue-600 to-blue-400'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Stats Row */}
      {progress && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-gray-800 rounded-lg p-3 text-center">
            <div className="text-xl font-bold text-white">{progress.filesProcessed}</div>
            <div className="text-xs text-gray-400 mt-0.5">
              {progress.totalFiles > 0 ? `of ${progress.totalFiles} files` : 'files processed'}
            </div>
          </div>
          <div className="bg-gray-800 rounded-lg p-3 text-center">
            <div className="text-xl font-bold text-orange-400">{progress.issuesFound}</div>
            <div className="text-xs text-gray-400 mt-0.5">issues found</div>
          </div>
          <div className="bg-gray-800 rounded-lg p-3 text-center">
            <div className="text-xl font-bold text-gray-300">
              {isAi ? '🤖' : '⚡'}
            </div>
            <div className="text-xs text-gray-400 mt-0.5">{isAi ? 'AI mode' : 'Static mode'}</div>
          </div>
        </div>
      )}

      {/* Current File */}
      {progress?.currentFile && scanState === 'running' && (
        <div className="bg-gray-800/50 rounded-lg px-3 py-2">
          <p className="text-xs text-gray-500 mb-0.5">Current file</p>
          <p className="text-xs font-mono text-gray-300 truncate">{progress.currentFile}</p>
        </div>
      )}
    </div>
  );
};
