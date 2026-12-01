/**
 * ToolMetricsOverview Component (Milestone M5)
 * 4-card KPI summary for the selected security stage analysis tool:
 * 1. Vulnerability Delta (Before vs After)
 * 2. Historical Gate Pass Rate
 * 3. Execution Duration & Gate Latency
 * 4. Critical Gate Blockers Resolved
 */

import React from 'react';
import {
  TrendingDown,
  CheckCircle2,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import { ToolAnalysis } from '../../../types/models';

export interface ToolMetricsOverviewProps {
  analysis: ToolAnalysis;
}

export const ToolMetricsOverview: React.FC<ToolMetricsOverviewProps> = ({ analysis }) => {
  const eliminated = analysis.beforeCount - analysis.afterCount;
  const percentEliminated =
    analysis.beforeCount > 0
      ? Math.round((eliminated / analysis.beforeCount) * 100)
      : 100;

  const formatSeconds = (sec: number): string => {
    if (sec < 60) return `${sec}s`;
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return s > 0 ? `${m}m ${s}s` : `${m}m`;
  };

  return (
    <div
      data-testid="tool-metrics-overview"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {/* 1. Vulnerability Delta */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E]">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <span>Tracked Flaws Delta</span>
          <TrendingDown className="h-4 w-4 text-emerald-500" aria-hidden="true" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span
            data-testid="metric-flaws-delta"
            className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white"
          >
            {analysis.beforeCount} → {analysis.afterCount}
          </span>
          <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            -{percentEliminated}%
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {eliminated} of {analysis.beforeCount} flaws eliminated
        </p>
      </div>

      {/* 2. Gate Pass Rate */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E]">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <span>Historical Pass Rate</span>
          <CheckCircle2 className="h-4 w-4 text-blue-500" aria-hidden="true" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span
            data-testid="metric-pass-rate"
            className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white"
          >
            {analysis.passRate}%
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            across {analysis.totalScans} runs
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Enforced across CI/CD execution history
        </p>
      </div>

      {/* 3. Execution Duration */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E]">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <span>Average Gate Latency</span>
          <Clock className="h-4 w-4 text-amber-500" aria-hidden="true" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span
            data-testid="metric-duration"
            className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white"
          >
            {formatSeconds(analysis.avgDurationSeconds)}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            average runtime
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {analysis.avgDurationSeconds <= 20
            ? 'Fast feedback stage (<20s)'
            : analysis.avgDurationSeconds <= 60
            ? 'Standard analysis gate'
            : 'Deep dynamic testing phase'}
        </p>
      </div>

      {/* 4. Critical Gate Blockers Resolved */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E]">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <span>Critical Blockers Resolved</span>
          <ShieldAlert className="h-4 w-4 text-red-500" aria-hidden="true" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span
            data-testid="metric-critical-resolved"
            className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white"
          >
            {analysis.criticalResolved}
          </span>
          <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            0 Remaining
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          High-severity gate blockers resolved
        </p>
      </div>
    </div>
  );
};

