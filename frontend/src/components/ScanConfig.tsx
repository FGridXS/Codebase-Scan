import React, { useState, useEffect } from 'react';
import { ScanConfig, ScanType } from '../types';
import { checkAiConnection } from '../services/api';
import { FolderBrowserModal } from './FolderBrowserModal';

interface Props {
  onStart: (config: ScanConfig) => void;
  isScanning: boolean;
}

const DEFAULT_CONFIG: ScanConfig = {
  folderPath: '',
  scanType: 'csharp',
  includeComplexity: true,
  useAiAnalysis: true,
  maxFileSizeKb: 500,
  lmStudioUrl: import.meta.env.VITE_LM_STUDIO_URL || 'http://host.docker.internal:1234',
  modelName: 'qwen3.5-0.8b',
};

export const ScanConfigPanel: React.FC<Props> = ({ onStart, isScanning }) => {
  const [config, setConfig] = useState<ScanConfig>(DEFAULT_CONFIG);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [aiStatus, setAiStatus] = useState<'unknown' | 'checking' | 'connected' | 'disconnected'>('unknown');
  const [showBrowser, setShowBrowser] = useState(false);

  const update = (patch: Partial<ScanConfig>) => setConfig((c) => ({ ...c, ...patch }));

  const handleCheckAi = async () => {
    setAiStatus('checking');
    const ok = await checkAiConnection(config.lmStudioUrl, config.modelName);
    setAiStatus(ok ? 'connected' : 'disconnected');
  };

  useEffect(() => {
    if (config.useAiAnalysis) handleCheckAi();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFolderSelect = (path: string) => {
    update({ folderPath: path });
    setShowBrowser(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!config.folderPath.trim()) return;
    onStart(config);
  };

  const aiStatusColor = {
    unknown: 'text-gray-400',
    checking: 'text-yellow-400',
    connected: 'text-green-400',
    disconnected: 'text-red-400',
  }[aiStatus];

  const aiStatusLabel = {
    unknown: 'Not checked',
    checking: 'Checking...',
    connected: 'Connected',
    disconnected: 'Not reachable',
  }[aiStatus];

  return (
    <>
      {showBrowser && (
        <FolderBrowserModal
          onSelect={handleFolderSelect}
          onClose={() => setShowBrowser(false)}
        />
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Folder Path */}
        <div>
          <label className="block text-sm font-semibold text-gray-300 mb-2">
            Codebase Folder Path
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              className="flex-1 bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors font-mono text-sm"
              placeholder="e.g. C:\Projects\MyApp"
              value={config.folderPath}
              onChange={(e) => update({ folderPath: e.target.value })}
              disabled={isScanning}
              required
            />
            <button
              type="button"
              onClick={() => setShowBrowser(true)}
              disabled={isScanning}
              className="px-4 py-3 rounded-lg bg-gray-700 hover:bg-gray-600 border border-gray-600 text-white text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap flex items-center gap-2"
            >
              <span>📁</span>
              Browse
            </button>
          </div>
          <p className="mt-1 text-xs text-gray-500">Type a path or click Browse to navigate folders</p>
        </div>

        {/* Scan Type */}
        <div>
          <label className="block text-sm font-semibold text-gray-300 mb-3">Scan Type</label>
          <div className="grid grid-cols-2 gap-3">
            {([
              { value: 'csharp', label: '.NET C#', icon: '⚙️', desc: 'Scans .cs files for SQL injection, insecure deserialization, weak crypto, and more' },
              { value: 'angular', label: 'Angular / TypeScript', icon: '🅰️', desc: 'Scans .ts & .html files for XSS, insecure storage, bypassSecurity calls, and more' },
            ] as { value: ScanType; label: string; icon: string; desc: string }[]).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => update({ scanType: opt.value })}
                disabled={isScanning}
                className={`p-4 rounded-xl border-2 text-left transition-all ${
                  config.scanType === opt.value
                    ? 'border-blue-500 bg-blue-500/10'
                    : 'border-gray-700 bg-gray-800 hover:border-gray-500'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <div className="text-2xl mb-2">{opt.icon}</div>
                <div className="font-semibold text-white text-sm">{opt.label}</div>
                <div className="text-xs text-gray-400 mt-1 leading-relaxed">{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Quick Options */}
        <div className="flex gap-6">
          <label className="flex items-center gap-3 cursor-pointer">
            <div className="relative">
              <input type="checkbox" className="sr-only"
                checked={config.includeComplexity}
                onChange={(e) => update({ includeComplexity: e.target.checked })}
                disabled={isScanning}
              />
              <div className={`w-10 h-6 rounded-full transition-colors ${config.includeComplexity ? 'bg-blue-600' : 'bg-gray-700'}`} />
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${config.includeComplexity ? 'translate-x-5' : 'translate-x-1'}`} />
            </div>
            <span className="text-sm text-gray-300">Include complexity checks</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <div className="relative">
              <input type="checkbox" className="sr-only"
                checked={config.useAiAnalysis}
                onChange={(e) => { update({ useAiAnalysis: e.target.checked }); if (e.target.checked) handleCheckAi(); }}
                disabled={isScanning}
              />
              <div className={`w-10 h-6 rounded-full transition-colors ${config.useAiAnalysis ? 'bg-purple-600' : 'bg-gray-700'}`} />
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${config.useAiAnalysis ? 'translate-x-5' : 'translate-x-1'}`} />
            </div>
            <span className="text-sm text-gray-300">AI deep analysis (LM Studio)</span>
          </label>
        </div>

        {/* AI Status */}
        {config.useAiAnalysis && (
          <div className="flex items-center gap-3 bg-gray-800 rounded-lg px-4 py-3 text-sm">
            <div className={`w-2 h-2 rounded-full ${
              aiStatus === 'connected' ? 'bg-green-400' :
              aiStatus === 'checking' ? 'bg-yellow-400 animate-pulse' :
              aiStatus === 'disconnected' ? 'bg-red-400' : 'bg-gray-500'
            }`} />
            <span className={aiStatusColor}>LM Studio: {aiStatusLabel}</span>
            <button type="button" onClick={handleCheckAi}
              className="ml-auto text-xs text-blue-400 hover:text-blue-300 underline"
              disabled={aiStatus === 'checking'}
            >
              Re-check
            </button>
          </div>
        )}

        {/* Advanced Settings */}
        <div>
          <button type="button" onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-sm text-gray-400 hover:text-gray-300 flex items-center gap-1"
          >
            <span className={`transition-transform ${showAdvanced ? 'rotate-90' : ''}`}>▶</span>
            Advanced Settings
          </button>

          {showAdvanced && (
            <div className="mt-4 space-y-4 pl-4 border-l border-gray-700">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">LM Studio URL</label>
                  <input type="text"
                    className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm font-mono focus:outline-none focus:border-blue-500"
                    value={config.lmStudioUrl}
                    onChange={(e) => update({ lmStudioUrl: e.target.value })}
                    disabled={isScanning}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">Model Name</label>
                  <input type="text"
                    className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm font-mono focus:outline-none focus:border-blue-500"
                    value={config.modelName}
                    onChange={(e) => update({ modelName: e.target.value })}
                    disabled={isScanning}
                  />
                </div>
              </div>
              <div className="w-40">
                <label className="block text-xs font-medium text-gray-400 mb-1">Max File Size (KB)</label>
                <input type="number"
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                  value={config.maxFileSizeKb} min={50} max={5000}
                  onChange={(e) => update({ maxFileSizeKb: Number(e.target.value) })}
                  disabled={isScanning}
                />
              </div>
            </div>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isScanning || !config.folderPath.trim()}
          className="w-full py-4 rounded-xl font-semibold text-white text-base bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-900/30"
        >
          {isScanning ? '⏳ Scanning...' : '🔍 Start Security Scan'}
        </button>
      </form>
    </>
  );
};
