/**
 * Chart Card Container Component
 * Standard surface container for charts with:
 * - 16px radius, 1px border, soft shadow
 * - Header with icon, title, and right-aligned "View details" link
 * - Computed one-sentence takeaway caption below
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, type LucideIcon } from 'lucide-react';

export interface ChartCardProps {
  title: string;
  icon?: LucideIcon;
  viewDetailsTo?: string;
  viewDetailsLabel?: string;
  takeawayCaption?: string;
  children: React.ReactNode;
  className?: string;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  icon: Icon,
  viewDetailsTo,
  viewDetailsLabel = 'View details',
  takeawayCaption,
  children,
  className = '',
}) => {
  return (
    <section
      aria-label={title}
      className={`rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800/80 dark:bg-[#111A2E] min-w-0 overflow-hidden w-full ${className}`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2.5 min-w-0">
          {Icon && (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </div>
          )}
          <h2 className="font-semibold text-base sm:text-lg text-slate-900 dark:text-slate-100 tracking-tight truncate">
            {title}
          </h2>
        </div>

        {viewDetailsTo && (
          <Link
            to={viewDetailsTo}
            className="group inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded px-1.5 py-0.5"
          >
            <span>{viewDetailsLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </Link>
        )}
      </div>

      {/* Main Chart Content */}
      <div className="pt-4 min-w-0 overflow-hidden">
        {children}
      </div>

      {/* Computed Takeaway Caption */}
      {takeawayCaption && (
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-blue-400" aria-hidden="true" />
            <span>{takeawayCaption}</span>
          </p>
        </div>
      )}
    </section>
  );
};

