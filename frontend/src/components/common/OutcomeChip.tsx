/**
 * Outcome Chip Component
 * Used exclusively for KPI metric cards to signal positive security states
 * (e.g. "Resolved", "0 Secrets", "Gate Passed").
 * Strictly separated from SeverityBadge (which is reserved for active findings).
 */

import React from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';

interface OutcomeChipProps {
  label: string;
  variant?: 'resolved' | 'passed';
  className?: string;
}

export const OutcomeChip: React.FC<OutcomeChipProps> = ({
  label,
  variant = 'resolved',
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300 ${className}`}
    >
      {variant === 'passed' ? (
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
      )}
      <span>{label}</span>
    </span>
  );
};

