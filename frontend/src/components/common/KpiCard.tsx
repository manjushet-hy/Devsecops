/**
 * KPI Metric Card Component
 * Premium SaaS metric card adhering to the Linear/Vercel SOC design pattern:
 * - Metric label and definition tooltip
 * - Large tabular figure
 * - Change chip (-100%, 12 ➔ 0)
 * - Visual mini-bar or sparkline indicator
 * - Security tool origin badge
 * - Outcome chip (Resolved / Gate Passed) for resolved/zero metrics
 */

import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { OutcomeChip } from './OutcomeChip';

interface KpiCardProps {
  label: string;
  figure: string | number;
  changeChip?: string;
  previousFigure?: string | number;
  tool: string;
  definition: string;
  outcome?: string;
  miniBarPercent?: number; // 0 to 100 representing reduction or progress
  className?: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  figure,
  changeChip,
  previousFigure,
  tool,
  definition,
  outcome,
  miniBarPercent = 100,
  className = '',
}) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <article
      className={`group relative rounded-2xl border border-slate-200/90 bg-white p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover dark:border-slate-800/80 dark:bg-[#111A2E] ${className}`}
    >
      {/* Top row: Label, tool badge, and tooltip */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium tracking-tight text-slate-500 dark:text-slate-400">
            {label}
          </span>
          <div className="relative inline-flex items-center">
            <button
              type="button"
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              onFocus={() => setShowTooltip(true)}
              onBlur={() => setShowTooltip(false)}
              className="rounded p-0.5 text-slate-400 hover:text-slate-600 focus-visible:outline-blue-600 dark:text-slate-500 dark:hover:text-slate-300"
              aria-label={`Definition for ${label}`}
            >
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            {showTooltip && (
              <div
                role="tooltip"
                className="absolute top-full left-0 z-20 mt-1 w-56 rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-700 shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {definition}
              </div>
            )}
          </div>
        </div>

        <span className="font-mono rounded-md border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          {tool}
        </span>
      </div>

      {/* Main figure and change info */}
      <div className="mt-3 flex items-baseline justify-between">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums dark:text-slate-100">
            {figure}
          </span>
          {previousFigure !== undefined && (
            <span className="font-mono text-xs text-slate-400 line-through dark:text-slate-500">
              was {previousFigure}
            </span>
          )}
        </div>

        {outcome ? (
          <OutcomeChip label={outcome} />
        ) : (
          changeChip && (
            <span className="font-mono inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
              {changeChip}
            </span>
          )
        )}
      </div>

      {/* Mini-bar progress/sparkline representation */}
      <div className="mt-4">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-500 dark:from-blue-500 dark:to-indigo-500"
            style={{ width: `${miniBarPercent}%` }}
            aria-hidden="true"
          />
        </div>
      </div>
    </article>
  );
};

