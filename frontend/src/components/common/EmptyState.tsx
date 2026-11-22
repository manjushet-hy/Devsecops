/**
 * Generic Empty State Component
 * Displayed when data queries, pipeline catalogs, or filters return no records.
 * Restyled for GateRail with clear messaging, contextual iconography, and optional call to action.
 */

import React from 'react';
import { Inbox, type LucideIcon } from 'lucide-react';
import { Button } from './Button';

export interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: LucideIcon;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  icon: IconComponent = Inbox,
  className = '',
}) => {
  return (
    <div
      data-testid="empty-state"
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/70 p-8 sm:p-12 text-center shadow-xs backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/50 ${className}`}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-500/20 dark:bg-blue-950/60 dark:text-blue-400">
        <IconComponent className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
      <p className="mt-1.5 max-w-md text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button variant="primary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
};

