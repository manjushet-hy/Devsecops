/**
 * Status Badge Component
 * Signals pipeline stage and gate outcomes (Passed, Failed, Running, Blocked).
 * Conforms to accessibility standards by displaying text alongside semantic icons.
 */

import React from 'react';
import { CheckCircle2, XCircle, Clock, AlertCircle } from 'lucide-react';

export type GateStatus = 'Passed' | 'Failed' | 'Running' | 'Blocked' | 'Skipped';

interface StatusBadgeProps {
  status: GateStatus;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  switch (status) {
    case 'Passed':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border border-green-300 bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-800 dark:border-green-800 dark:bg-green-950/50 dark:text-green-300 ${className}`}
        >
          <CheckCircle2 className="h-3.5 w-3.5 text-green-600 dark:text-green-400" aria-hidden="true" />
          <span>Passed</span>
        </span>
      );
    case 'Failed':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-800 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300 ${className}`}
        >
          <XCircle className="h-3.5 w-3.5 text-red-600 dark:text-red-400" aria-hidden="true" />
          <span>Failed</span>
        </span>
      );
    case 'Running':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border border-blue-300 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-800 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300 ${className}`}
        >
          <Clock className="h-3.5 w-3.5 animate-spin text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>Running</span>
        </span>
      );
    case 'Blocked':
    case 'Skipped':
    default:
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 ${className}`}
        >
          <AlertCircle className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
  }
};

