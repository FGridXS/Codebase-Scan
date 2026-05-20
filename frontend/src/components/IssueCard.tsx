import React, { useState } from 'react';
import { SecurityIssue } from '../types';
import { SeverityBadge } from './SeverityBadge';

interface Props {
  issue: SecurityIssue;
}

const sourceLabel: Record<string, { label: string; color: string }> = {
  static: { label: 'Static Analysis', color: 'text-blue-400' },
  ai: { label: 'AI Analysis', color: 'text-purple-400' },
  complexity: { label: 'Complexity', color: 'text-yellow-400' },
};

export const IssueCard: React.FC<Props> = ({ issue }) => {
  const [expanded, setExpanded] = useState(false);
  const src = sourceLabel[issue.source] || sourceLabel.static;

  return (
    <div className={`border rounded-xl overflow-hidden transition-all ${
      issue.severity === 'critical' ? 'border-red-500/30 bg-red-500/5' :
      issue.severity === 'high' ? 'border-orange-500/30 bg-orange-500/5' :
      issue.severity === 'medium' ? 'border-yellow-500/30 bg-yellow-500/5' :
      'border-gray-700 bg-gray-800/50'
    }`}>
      {/* Header */}
      <button
        className="w-full text-left px-5 py-4 hover:bg-white/5 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <SeverityBadge severity={issue.severity} />
            <div className="min-w-0">
              <p className="font-semibold text-white text-sm leading-snug">{issue.title}</p>
              <p className="text-xs text-gray-400 mt-0.5 font-mono truncate">
                {issue.relativePath}:{issue.line}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className={`text-xs ${src.color}`}>{src.label}</span>
            <span className="text-gray-500 text-xs px-2 py-0.5 bg-gray-800 rounded border border-gray-700">
              {issue.category}
            </span>
            <span className="text-gray-500 text-sm">{expanded ? '▲' : '▼'}</span>
          </div>
        </div>
      </button>

      {/* Expanded Content */}
      {expanded && (
        <div className="px-5 pb-5 space-y-4 border-t border-gray-700/50">
          {/* Description */}
          <div className="pt-4">
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Description</h4>
            <p className="text-sm text-gray-300 leading-relaxed">{issue.description}</p>
          </div>

          {/* Code Snippet */}
          {issue.codeSnippet && (
            <div>
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Code</h4>
              <pre className="bg-gray-900 rounded-lg p-4 text-xs text-gray-300 font-mono overflow-x-auto leading-relaxed border border-gray-700">
                {issue.codeSnippet}
              </pre>
            </div>
          )}

          {/* Recommendation */}
          <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
            <h4 className="text-xs font-semibold text-green-400 uppercase tracking-wider mb-2">
              Recommended Fix
            </h4>
            <p className="text-sm text-gray-300 leading-relaxed">{issue.recommendation}</p>
          </div>

          {/* Meta */}
          <div className="flex flex-wrap gap-3">
            {issue.cweId && (
              <a
                href={`https://cwe.mitre.org/data/definitions/${issue.cweId.replace('CWE-', '')}.html`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-400 hover:text-blue-300 underline"
              >
                {issue.cweId}
              </a>
            )}
            {issue.owaspCategory && (
              <span className="text-xs text-gray-500">{issue.owaspCategory}</span>
            )}
            <span className="text-xs text-gray-600 font-mono ml-auto">
              Line {issue.line} · {issue.relativePath}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
