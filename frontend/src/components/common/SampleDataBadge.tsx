/**
 * Sample Data Badge Component
 * Displays a prominent visual banner across the security dashboard
 * to inform viewers that pipeline metrics are powered by static sample data
 * until the live FastAPI backend is connected.
 */

import React from 'react';
import { Database } from 'lucide-react';

interface SampleDataBadgeProps {
  className?: string;
}

export const SampleDataBadge: React.FC<SampleDataBadgeProps> = ({ className = '' }) => {
  return (
    <div
      role="status"
      aria-label="Application using sample data"
      className={`inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900 shadow-sm transition-colors dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200 ${className}`}
    >
      <Database className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
      <span>Sample data</span>
    </div>
  );
};

