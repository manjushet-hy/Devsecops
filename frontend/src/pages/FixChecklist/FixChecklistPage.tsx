/**
 * Fix Checklist Page (Milestone M4)
 * Prioritized developer remediation task list grouped by urgency:
 * - Fix Now (P0): Critical CVEs and Leaked AWS Secret Keys (blocks Trivy and Gitleaks gates)
 * - Fix Soon (P1): SQL injection and Privileged container execution (blocks SonarCloud and Checkov gates)
 * - Backlog (P2): Defense-in-depth hygiene (non-root users, read-only rootfs, missing CSP/HSTS)
 * - Interactive completion checkboxes with persistent browser localStorage tracking
 * - Real-time progress bar calculation and "Show Open Only" filter toggle
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  CheckSquare,
  Square,
  RotateCcw,
  FileCode,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { EmptyState } from '../../components/common/EmptyState';
import { SeverityBadge } from '../../components/common/SeverityBadge';
import { useAsync } from '../../hooks/useAsync';
import { findingService } from '../../services/findingService';
import { safeStorage } from '../../utils/storage';
import { Finding } from '../../types/models';

const STORAGE_KEY = 'gaterail_checklist_completed';

interface PriorityGroup {
  priority: 'P0' | 'P1' | 'P2';
  title: string;
  subtitle: string;
  badgeColor: string;
  items: Finding[];
}

export const FixChecklistPage: React.FC = () => {
  const [showOpenOnly, setShowOpenOnly] = useState(false);
  const [completedIds, setCompletedIds] = useState<Set<string> | null>(() => {
    try {
      const stored = safeStorage.getItem(STORAGE_KEY);
      if (stored !== null) {
        const parsed: string[] = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return new Set(parsed);
        }
      }
    } catch (e) {
      console.warn('Failed to parse checklist storage:', e);
    }
    return null;
  });

  // Fetch findings catalog
  const fetchFindings = useCallback(async (): Promise<Finding[]> => {
    return findingService.getFindings();
  }, []);

  const { data: findings, loading, error, execute } = useAsync<Finding[]>(fetchFindings);

  // Effective set of completed IDs: user-saved state if present, otherwise default to Remediated findings
  const effectiveCompletedIds = useMemo(() => {
    if (completedIds !== null) return completedIds;
    if (!findings) return new Set<string>();
    return new Set(findings.filter((f) => f.status === 'Remediated').map((f) => f.id));
  }, [completedIds, findings]);

  // Toggle item completion
  const handleToggle = (id: string) => {
    const next = new Set(effectiveCompletedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setCompletedIds(next);
    safeStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(next)));
  };

  // Reset checklist to baseline default
  const handleResetToDefaults = () => {
    if (!findings) return;
    const defaultCompleted = new Set(
      findings.filter((f) => f.status === 'Remediated').map((f) => f.id)
    );
    setCompletedIds(defaultCompleted);
    safeStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(defaultCompleted)));
  };

  // Group findings into P0 (Critical), P1 (High), and P2 (Medium & Low)
  const priorityGroups: PriorityGroup[] = useMemo(() => {
    if (!findings) return [];

    const p0Items = findings.filter((f) => f.severity === 'Critical');
    const p1Items = findings.filter((f) => f.severity === 'High');
    const p2Items = findings.filter((f) => f.severity === 'Medium' || f.severity === 'Low');

    return [
      {
        priority: 'P0',
        title: 'Fix Now (Immediate Pipeline Blockers)',
        subtitle: 'Critical CVEs and secret credentials that cause Gitleaks and Trivy gates to fail immediately.',
        badgeColor: 'border-red-300 bg-red-100 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-300',
        items: p0Items,
      },
      {
        priority: 'P1',
        title: 'Fix Soon (High Priority Gate Guardrails)',
        subtitle: 'Code quality and IaC misconfigurations that break SonarCloud and Checkov admission rules.',
        badgeColor: 'border-orange-300 bg-orange-100 text-orange-800 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-300',
        items: p1Items,
      },
      {
        priority: 'P2',
        title: 'Backlog (Defense-in-Depth Hardening)',
        subtitle: 'Non-root container execution, read-only rootfs, and missing web security headers.',
        badgeColor: 'border-blue-300 bg-blue-100 text-blue-800 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300',
        items: p2Items,
      },
    ];
  }, [findings]);

  // Overall progress calculations
  const totalCount = findings?.length || 0;
  const completedCount = effectiveCompletedIds.size;
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  if (loading) {
    return (
      <div data-testid="checklist-loading-state" className="space-y-6 animate-fade-in">
        <PageHeader
          title="Remediation Fix Checklist"
          description="Prioritized developer task list grouped into Fix Now, Fix Soon, and Backlog with persistent tracking."
          section="Reports"
        />
        <SkeletonLoader className="h-28" />
        <SkeletonLoader className="h-64" />
        <SkeletonLoader className="h-64" />
      </div>
    );
  }

  if (error || !findings) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title="Remediation Fix Checklist"
          description="Prioritized developer task list grouped into Fix Now, Fix Soon, and Backlog with persistent tracking."
          section="Reports"
        />
        <ErrorState
          title="Failed to load fix checklist"
          message={error?.message || 'Unable to retrieve tasks from the services layer.'}
          onRetry={execute}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Page Header */}
      <PageHeader
        title="Remediation Fix Checklist"
        description="Prioritized developer task list grouped into Fix Now, Fix Soon, and Backlog with persistent completion tracking."
        section="Reports"
      />

      {/* Checklist Progress & Summary Bar */}
      <section
        aria-label="Checklist Progress Overview"
        className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E] space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Remediation Completion Progress
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span
                data-testid="checklist-percentage-text"
                className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white"
              >
                {completionPercentage}%
              </span>
              <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                ({completedCount} of {totalCount} tasks resolved)
              </span>
            </div>
          </div>

          {/* Action Buttons: Filter & Reset */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="toggle-open-only-btn"
              onClick={() => setShowOpenOnly((prev) => !prev)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                showOpenOnly
                  ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {showOpenOnly ? 'Showing Open Only' : 'Show Open Only'}
            </button>

            <button
              type="button"
              data-testid="reset-checklist-btn"
              onClick={handleResetToDefaults}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset to Defaults</span>
            </button>
          </div>
        </div>

        {/* Progress Bar Container */}
        <div className="w-full bg-slate-100 rounded-full h-3 dark:bg-slate-800 overflow-hidden">
          <div
            data-testid="checklist-progress-bar"
            style={{ width: `${completionPercentage}%` }}
            className={`h-3 rounded-full transition-all duration-500 ease-out ${
              completionPercentage === 100
                ? 'bg-emerald-500'
                : completionPercentage >= 50
                ? 'bg-blue-600'
                : 'bg-amber-500'
            }`}
          />
        </div>
      </section>

      {/* Priority Groups */}
      <div className="space-y-6">
        {priorityGroups.map((group) => {
          // Filter items if showOpenOnly is active
          const visibleItems = showOpenOnly
            ? group.items.filter((item) => !effectiveCompletedIds.has(item.id))
            : group.items;

          if (showOpenOnly && visibleItems.length === 0) {
            return null;
          }

          return (
            <section
              key={group.priority}
              data-testid={`priority-group-${group.priority.toLowerCase()}`}
              aria-label={group.title}
              className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E] space-y-4"
            >
              {/* Group Header */}
              <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-xs font-extrabold uppercase tracking-wide ${group.badgeColor}`}
                  >
                    {group.priority}
                  </span>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                    {group.title}
                  </h2>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {group.subtitle}
                </p>
              </div>

              {/* Tasks List */}
              <div className="space-y-3">
                {visibleItems.map((finding) => {
                  const isChecked = effectiveCompletedIds.has(finding.id);

                  return (
                    <div
                      key={finding.id}
                      data-testid={`checklist-item-${finding.id}`}
                      onClick={() => handleToggle(finding.id)}
                      tabIndex={0}
                      role="checkbox"
                      aria-checked={isChecked}
                      onKeyDown={(e) => {
                        if (e.key === ' ' || e.key === 'Enter') {
                          e.preventDefault();
                          handleToggle(finding.id);
                        }
                      }}
                      className={`cursor-pointer rounded-xl border p-4 transition-all duration-150 flex items-start gap-3.5 ${
                        isChecked
                          ? 'border-emerald-200 bg-emerald-50/30 dark:border-emerald-950/40 dark:bg-emerald-950/10 opacity-80'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      {/* Checkbox Icon */}
                      <button
                        type="button"
                        aria-label={isChecked ? `Mark ${finding.title} as open` : `Mark ${finding.title} as completed`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggle(finding.id);
                        }}
                        className="mt-0.5 shrink-0 text-slate-400 hover:text-slate-600 focus:outline-none"
                      >
                        {isChecked ? (
                          <CheckSquare className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        ) : (
                          <Square className="h-5 w-5 text-slate-300 dark:text-slate-600" aria-hidden="true" />
                        )}
                      </button>

                      {/* Content */}
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <SeverityBadge severity={finding.severity} />
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {finding.tool}
                          </span>
                          <span className="text-xs font-mono text-slate-400">
                            {finding.id}
                          </span>
                          {isChecked && (
                            <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 ml-auto">
                              ✓ Resolved in Hardened Release
                            </span>
                          )}
                        </div>

                        <h3
                          className={`text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 ${
                            isChecked ? 'line-through text-slate-500 dark:text-slate-400' : ''
                          }`}
                        >
                          {finding.title}
                        </h3>

                        {/* File Coordinates & Rule */}
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-mono">
                          {finding.file && (
                            <div className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                              <FileCode className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                              <span>{finding.file}:{finding.line}</span>
                            </div>
                          )}
                          <span className="text-slate-300 dark:text-slate-700">·</span>
                          <span>Rule: {finding.rule}</span>
                        </div>

                        {/* Fix Guidance */}
                        <div className="mt-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-700 dark:bg-slate-800/50 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
                          <strong className="text-slate-800 dark:text-slate-200 block mb-0.5">
                            Developer Remediation Action:
                          </strong>
                          {finding.fixGuidance}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* All Tasks Completed State when Show Open Only is active and 0 open remain */}
      {showOpenOnly && priorityGroups.every((g) => g.items.every((item) => effectiveCompletedIds.has(item.id))) && (
        <EmptyState
          title="All Action Items Resolved!"
          description="Every security finding has been checked off. The pipeline gates will pass with zero blocking vulnerabilities."
          actionLabel="Show All Checklist Tasks"
          onAction={() => setShowOpenOnly(false)}
        />
      )}
    </div>
  );
};
