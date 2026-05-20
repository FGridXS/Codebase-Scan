import React, { useState, useMemo } from 'react';
import { ScanResult, Severity, IssueSource } from '../types';
import { SeverityBadge } from './SeverityBadge';
import { IssueCard } from './IssueCard';

interface Props {
  result: ScanResult;
  onNewScan: () => void;
}

const SEVERITIES: Severity[] = ['critical', 'high', 'medium', 'low', 'info'];

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.floor(ms / 60000)}m ${Math.floor((ms % 60000) / 1000)}s`;
}

export const ScanResults: React.FC<Props> = ({ result, onNewScan }) => {
  const [filterSeverity, setFilterSeverity] = useState<Severity | 'all'>('all');
  const [filterSource, setFilterSource] = useState<IssueSource | 'all'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(result.issues.map((i) => i.category))).sort()],
    [result.issues]
  );

  const filtered = useMemo(() => {
    return result.issues.filter((issue) => {
      if (filterSeverity !== 'all' && issue.severity !== filterSeverity) return false;
      if (filterSource !== 'all' && issue.source !== filterSource) return false;
      if (filterCategory !== 'all' && issue.category !== filterCategory) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          issue.title.toLowerCase().includes(q) ||
          issue.description.toLowerCase().includes(q) ||
          issue.relativePath.toLowerCase().includes(q) ||
          issue.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [result.issues, filterSeverity, filterSource, filterCategory, searchQuery]);

  const { summary } = result;

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-white">Scan Complete</h2>
            <p className="text-sm text-gray-400 mt-1 font-mono">{result.folderPath}</p>
          </div>
          <button
            onClick={onNewScan}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors shrink-0"
          >
            New Scan
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          <div className="bg-gray-900 rounded-xl p-4">
            <div className="text-2xl font-bold text-white">{result.scannedFiles}</div>
            <div className="text-xs text-gray-400 mt-0.5">Files scanned</div>
          </div>
          <div className="bg-gray-900 rounded-xl p-4">
            <div className="text-2xl font-bold text-orange-400">{summary.total}</div>
            <div className="text-xs text-gray-400 mt-0.5">Total issues</div>
          </div>
          <div className="bg-gray-900 rounded-xl p-4">
            <div className="text-2xl font-bold text-red-400">{summary.critical + summary.high}</div>
            <div className="text-xs text-gray-400 mt-0.5">Critical + High</div>
          </div>
          <div className="bg-gray-900 rounded-xl p-4">
            <div className="text-2xl font-bold text-gray-300">{formatDuration(result.durationMs)}</div>
            <div className="text-xs text-gray-400 mt-0.5">Scan duration</div>
          </div>
        </div>

        {/* Severity Breakdown */}
        <div className="flex flex-wrap gap-2">
          {SEVERITIES.map((sev) => (
            <div key={sev} className="flex items-center gap-2 bg-gray-900/60 rounded-lg px-3 py-2">
              <SeverityBadge severity={sev} />
              <span className="text-white font-semibold text-sm">{summary[sev]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Issue List */}
      <div>
        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-4">
          <input
            type="text"
            placeholder="Search issues..."
            className="flex-1 min-w-48 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value as Severity | 'all')}
          >
            <option value="all">All Severities</option>
            {SEVERITIES.map((s) => (
              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>
          <select
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
            value={filterSource}
            onChange={(e) => setFilterSource(e.target.value as IssueSource | 'all')}
          >
            <option value="all">All Sources</option>
            <option value="static">Static Analysis</option>
            <option value="ai">AI Analysis</option>
            <option value="complexity">Complexity</option>
          </select>
          <select
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat === 'all' ? 'All Categories' : cat}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-300">
            {filtered.length === result.issues.length
              ? `${result.issues.length} issues`
              : `${filtered.length} of ${result.issues.length} issues`}
          </h3>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <div className="text-4xl mb-3">🎉</div>
            <p className="font-medium">No issues match your filters</p>
            <p className="text-sm mt-1">Try adjusting the filters above</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((issue) => (
              <IssueCard key={issue.id} issue={issue} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
