/**
 * Finding Card Component (Milestone M4)
 * Individual security finding card displaying:
 * - Multi-modal SeverityBadge and Tool provenance tag
 * - File location and line number coordinates
 * - Plain-English "Why it matters" risk explanation
 * - Actionable "How to fix" developer remediation guidance
 * - Real NVD Intelligence trigger for CVE findings
 */

import React from 'react';
import {
  FileCode,
  Wrench,
  AlertCircle,
  Database,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { Finding } from '../../../types/models';
import { SeverityBadge } from '../../../components/common/SeverityBadge';

export interface FindingCardProps {
  finding: Finding;
  onInspectCve?: (cveId: string) => void;
  className?: string;
}

export const FindingCard: React.FC<FindingCardProps> = ({
  finding,
  onInspectCve,
  className = '',
}) => {
  // Detect if finding is a CVE to enable live NVD lookup
  const isCve = finding.rule.startsWith('CVE-') || finding.title.includes('CVE-');
  const cveMatch = finding.rule.match(/CVE-\d{4}-\d{4,}/i) || finding.title.match(/CVE-\d{4}-\d{4,}/i);
  const cveId = cveMatch ? cveMatch[0].toUpperCase() : null;

  return (
    <article
      data-testid={`finding-card-${finding.id}`}
      className={`rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E] transition-shadow hover:shadow-md ${className}`}
    >
      {/* Top Header: Severity, Tool, Status & ID */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-100 pb-3.5 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <SeverityBadge severity={finding.severity} />
          <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {finding.tool}
          </span>
          <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
            {finding.id}
          </span>
        </div>

        {/* Status Badge */}
        <div>
          {finding.status === 'Remediated' ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span>Remediated</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
              <Clock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <span>Open Finding</span>
            </span>
          )}
        </div>
      </div>

      {/* Title & Coordinates */}
      <div className="mt-3.5">
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug">
          {finding.title}
        </h2>

        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          {finding.file && (
            <div className="flex items-center gap-1 font-mono text-slate-600 dark:text-slate-300">
              <FileCode className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>
                {finding.file}
                {finding.line ? `:${finding.line}` : ''}
              </span>
            </div>
          )}
          <span className="text-slate-300 dark:text-slate-700">·</span>
          <div className="flex items-center gap-1 font-mono">
            <span>Rule: <strong>{finding.rule}</strong></span>
          </div>
        </div>
      </div>

      {/* Description & Fix Guidance Grid */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
        {/* Why it Matters (Risk) */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/75 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200 font-bold mb-1">
            <AlertCircle className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>Why it Matters:</span>
          </div>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            {finding.description}
          </p>
        </div>

        {/* How to Fix (Remediation) */}
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 p-3.5 dark:border-blue-900/40 dark:bg-blue-950/20">
          <div className="flex items-center gap-1.5 text-blue-900 dark:text-blue-300 font-bold mb-1">
            <Wrench className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>Developer Fix Guidance:</span>
          </div>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
            {finding.fixGuidance}
          </p>
        </div>
      </div>

      {/* Live NVD Intelligence Button (if CVE) */}
      {isCve && cveId && (
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Enriched via National Vulnerability Database (NIST)
          </span>
          <button
            type="button"
            data-testid={`inspect-nvd-btn-${finding.id}`}
            onClick={() => onInspectCve?.(cveId)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60 transition-colors shadow-2xs"
          >
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Inspect NVD Record ({cveId})</span>
          </button>
        </div>
      )}
    </article>
  );
};
