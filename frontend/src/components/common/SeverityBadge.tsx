/**
 * Severity Badge Component
 * Renders vulnerability and issue severity levels for findings.
 * Color is NEVER the only signal: always pairs with an icon and clear text label.
 * Low uses Slate and Info uses Violet (neither uses Brand Blue).
 */

import React from 'react';
import { AlertOctagon, AlertTriangle, AlertCircle, Info, ShieldAlert } from 'lucide-react';

export type SeverityLevel = 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';

interface SeverityBadgeProps {
  severity: SeverityLevel;
  className?: string;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity, className = '' }) => {
  switch (severity) {
    case 'Critical':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300 ${className}`}
        >
          <ShieldAlert className="h-3.5 w-3.5 text-red-600 dark:text-red-400" aria-hidden="true" />
          <span>Critical</span>
        </span>
      );
    case 'High':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-md border border-orange-200 bg-orange-50 px-2 py-0.5 text-xs font-semibold text-orange-800 dark:border-orange-900/60 dark:bg-orange-950/50 dark:text-orange-300 ${className}`}
        >
          <AlertOctagon className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" aria-hidden="true" />
          <span>High</span>
        </span>
      );
    case 'Medium':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300 ${className}`}
        >
          <AlertTriangle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <span>Medium</span>
        </span>
      );
    case 'Low':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 ${className}`}
        >
          <AlertCircle className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          <span>Low</span>
        </span>
      );
    case 'Info':
    default:
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-md border border-violet-200 bg-violet-50 px-2 py-0.5 text-xs font-medium text-violet-800 dark:border-violet-900/60 dark:bg-violet-950/50 dark:text-violet-300 ${className}`}
        >
          <Info className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" aria-hidden="true" />
          <span>Info</span>
        </span>
      );
  }
};
