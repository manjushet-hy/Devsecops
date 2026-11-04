/**
 * Severity Badge Component
 * Renders vulnerability and issue severity levels with consistent design tokens.
 * ACCESSIBILITY RULE: Never rely on color alone — always pairs color with a clear text label
 * and a distinct semantic icon for WCAG AA compliance.
 */

import React from 'react';
import { AlertOctagon, AlertTriangle, AlertCircle, Info, ShieldAlert } from 'lucide-react';

export type SeverityLevel = 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';

interface SeverityBadgeProps {
  severity: SeverityLevel;
  className?: string;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity, className = '' }) => {
  // Map severities to semantic styling and icons ensuring multi-modal signaling
  switch (severity) {
    case 'Critical':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-md border border-red-300 bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-900 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200 ${className}`}
        >
          <ShieldAlert className="h-3.5 w-3.5 text-red-700 dark:text-red-400" aria-hidden="true" />
          <span>Critical</span>
        </span>
      );
    case 'High':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-md border border-orange-300 bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-900 dark:border-orange-800 dark:bg-orange-950/60 dark:text-orange-200 ${className}`}
        >
          <AlertOctagon className="h-3.5 w-3.5 text-orange-700 dark:text-orange-400" aria-hidden="true" />
          <span>High</span>
        </span>
      );
    case 'Medium':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200 ${className}`}
        >
          <AlertTriangle className="h-3.5 w-3.5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
          <span>Medium</span>
        </span>
      );
    case 'Low':
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-md border border-blue-300 bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-900 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200 ${className}`}
        >
          <AlertCircle className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
          <span>Low</span>
        </span>
      );
    case 'Info':
    default:
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-md border border-sky-300 bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-900 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200 ${className}`}
        >
          <Info className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400" aria-hidden="true" />
          <span>Info</span>
        </span>
      );
  }
};
