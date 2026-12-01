/**
 * GateRuleCallout Component (Milestone M5)
 * Details the strict automated security gate enforcement rule,
 * stage execution timing, fail-secure abort criteria, and quick catalog navigation.
 */

import React from 'react';
import {
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ToolAnalysis } from '../../../types/models';

export interface GateRuleCalloutProps {
  analysis: ToolAnalysis;
}

export const GateRuleCallout: React.FC<GateRuleCalloutProps> = ({ analysis }) => {
  return (
    <div
      data-testid="gate-rule-callout"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E] space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300">
              {analysis.category}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">·</span>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {analysis.stageName}
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Automated Gate Enforcement Rule
          </h2>
        </div>

        {/* View Findings Link */}
        <Link
          to={`/findings?tool=${encodeURIComponent(analysis.tool)}`}
          data-testid="view-findings-link"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700/80 transition-colors self-start sm:self-auto"
        >
          <span>View {analysis.tool} Findings</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Strict Gate Rule Box */}
      <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 dark:border-blue-950/60 dark:bg-blue-950/20">
        <div className="flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-300">
              Mandatory Gate Criterion (Fail-Secure)
            </span>
            <p
              data-testid="gate-rule-text"
              className="text-sm font-medium text-slate-800 dark:text-slate-200 font-mono"
            >
              {analysis.gateRule}
            </p>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
        <strong>Fail-Secure Mechanism:</strong> If the gate criteria are not satisfied, the runner returns a non-zero exit code. GitHub Actions immediately cancels downstream stages, ensuring that unverified, vulnerable, or unsigned artifacts cannot be compiled, signed, or admitted into the Amazon EKS cluster.
      </p>
    </div>
  );
};
