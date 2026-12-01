/**
 * ToolComparisonVisual Component (Milestone M5)
 * Visual before-and-after vulnerability breakdown for the selected tool,
 * highlighting the measured remediation delta between baseline run #38 and release run #42.
 */

import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { ToolAnalysis } from '../../../types/models';

export interface ToolComparisonVisualProps {
  analysis: ToolAnalysis;
}

export const ToolComparisonVisual: React.FC<ToolComparisonVisualProps> = ({ analysis }) => {
  const eliminated = analysis.beforeCount - analysis.afterCount;
  const percentEliminated =
    analysis.beforeCount > 0
      ? Math.round((eliminated / analysis.beforeCount) * 100)
      : 100;

  return (
    <div
      data-testid="tool-comparison-visual"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E] space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Before vs. After Vulnerability Comparison
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Measured flaw remediation delta between uncontrolled baseline (#38) and gate-enforced release (#42).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-extrabold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            {percentEliminated}% Remediated
          </span>
        </div>
      </div>

      {/* Visual Comparison Bars */}
      <div className="space-y-4">
        {/* Baseline Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-slate-600 dark:text-slate-300">
              Baseline Run #38 (Uncontrolled)
            </span>
            <span className="font-mono text-slate-900 dark:text-white">
              {analysis.beforeCount} flaws detected
            </span>
          </div>
          <div className="h-4 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              data-testid="baseline-comparison-bar"
              style={{ width: '100%' }}
              className="h-full rounded-full bg-red-500/80 transition-all duration-500"
            />
          </div>
        </div>

        {/* Remediated Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-slate-600 dark:text-slate-300">
              Remediated Run #42 (Gate-Enforced)
            </span>
            <span className="font-mono text-slate-900 dark:text-white">
              {analysis.afterCount} flaws remaining
            </span>
          </div>
          <div className="h-4 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
            {eliminated > 0 && (
              <div
                data-testid="eliminated-comparison-bar"
                style={{ width: `${percentEliminated}%` }}
                className="h-full bg-emerald-500 transition-all duration-500"
                title={`${eliminated} flaws eliminated`}
              />
            )}
            {analysis.afterCount > 0 && (
              <div
                data-testid="remaining-comparison-bar"
                style={{ width: `${100 - percentEliminated}%` }}
                className="h-full bg-amber-500 transition-all duration-500"
                title={`${analysis.afterCount} flaws remaining in backlog`}
              />
            )}
          </div>
        </div>
      </div>

      {/* Summary Chips */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/50 p-3 dark:border-emerald-950/40 dark:bg-emerald-950/10">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
          <div className="text-xs">
            <span className="font-bold text-emerald-900 dark:text-emerald-300">
              {eliminated} Flaws Remediated
            </span>
            <p className="text-slate-500 dark:text-slate-400">
              Successfully fixed before release admission
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" aria-hidden="true" />
          <div className="text-xs">
            <span className="font-bold text-slate-800 dark:text-slate-200">
              {analysis.afterCount === 0
                ? 'Zero Open Findings'
                : `${analysis.afterCount} Low/Medium Backlog`}
            </span>
            <p className="text-slate-500 dark:text-slate-400">
              {analysis.afterCount === 0
                ? 'Completely clean gate pass'
                : 'Non-blocking hygiene items tracked in backlog'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

