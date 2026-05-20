import React from 'react';
import { Severity } from '../types';

interface Props {
  severity: Severity;
  size?: 'sm' | 'md';
}

const config: Record<Severity, { label: string; classes: string }> = {
  critical: { label: 'CRITICAL', classes: 'bg-red-500/20 text-red-400 border-red-500/30' },
  high: { label: 'HIGH', classes: 'bg-orange-500/20 text-orange-400 border-orange-500/30' },
  medium: { label: 'MEDIUM', classes: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  low: { label: 'LOW', classes: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  info: { label: 'INFO', classes: 'bg-gray-500/20 text-gray-400 border-gray-500/30' },
};

export const SeverityBadge: React.FC<Props> = ({ severity, size = 'sm' }) => {
  const { label, classes } = config[severity];
  const sizeClasses = size === 'md' ? 'px-3 py-1 text-sm' : 'px-2 py-0.5 text-xs';
  return (
    <span className={`inline-flex items-center rounded border font-bold tracking-wide ${classes} ${sizeClasses}`}>
      {label}
    </span>
  );
};
