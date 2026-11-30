/**
 * Pipeline Runs Table Component
 * Comprehensive interactive table displaying CI/CD pipeline executions (#42 down to #38):
 * - Search by branch, commit hash, or run label
 * - Status outcome filter pills (All, Passed, Failed)
 * - Row expansion displaying 6-stage execution details and failure remediation advice
 * - Accessible keyboard navigation and ARIA semantics
 */

import React, { useState, useMemo } from 'react';
import {
  Search,
  ChevronDown,
  ChevronRight,
  GitCommit,
  GitBranch,
  Clock,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import { Run, Stage } from '../../../types/models';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { RunStageDetails } from './RunStageDetails';
import { RunOutcomeFilter } from '../types';

export interface PipelineRunsTableProps {
  runs: Run[];
  stages?: Stage[];
  className?: string;
}

export const PipelineRunsTable: React.FC<PipelineRunsTableProps> = ({
  runs,
  stages,
  className = '',
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [outcomeFilter, setOutcomeFilter] = useState<RunOutcomeFilter>('all');
  const [expandedRunIds, setExpandedRunIds] = useState<Set<number>>(new Set([42, 41])); // Default expand #42 and #41 for immediate visibility

  // Filter runs based on outcome and search query
  const filteredRuns = useMemo(() => {
    return runs.filter((run) => {
      // Outcome filter
      if (outcomeFilter === 'passed' && run.status !== 'Passed') return false;
      if (outcomeFilter === 'failed' && run.status !== 'Failed') return false;

      // Search query filter (matches run id, name, branch, commit, or message)
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesId = `#${run.id}`.includes(query) || `${run.id}`.includes(query);
        const matchesName = run.name.toLowerCase().includes(query);
        const matchesBranch = run.branch.toLowerCase().includes(query);
        const matchesCommit = run.commitHash.toLowerCase().includes(query);
        const matchesMessage = run.message.toLowerCase().includes(query);
        return matchesId || matchesName || matchesBranch || matchesCommit || matchesMessage;
      }

      return true;
    });
  }, [runs, outcomeFilter, searchQuery]);

  // Counts for filter pills
  const totalCount = runs.length;
  const passedCount = runs.filter((r) => r.status === 'Passed').length;
  const failedCount = runs.filter((r) => r.status === 'Failed').length;

  const toggleRun = (runId: number) => {
    setExpandedRunIds((prev) => {
      const next = new Set(prev);
      if (next.has(runId)) {
        next.delete(runId);
      } else {
        next.add(runId);
      }
      return next;
    });
  };

  const expandAll = () => {
    setExpandedRunIds(new Set(filteredRuns.map((r) => r.id)));
  };

  const collapseAll = () => {
    setExpandedRunIds(new Set());
  };

  const resetFilters = () => {
    setSearchQuery('');
    setOutcomeFilter('all');
  };

  return (
    <div
      data-testid="pipeline-runs-table-container"
      className={`rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E] overflow-hidden ${className}`}
    >
      {/* Controls Bar: Search & Filter Pills */}
      <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            data-testid="runs-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by run #, branch, commit, or tool..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/75 pl-9 pr-4 py-2 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-blue-400 dark:focus:bg-slate-900"
          />
        </div>

        {/* Filter Pills and Expand/Collapse Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Outcome Filter Group */}
          <div
            role="group"
            aria-label="Filter runs by outcome"
            className="inline-flex rounded-xl border border-slate-200 bg-slate-50/75 p-1 dark:border-slate-800 dark:bg-slate-900/50"
          >
            <button
              type="button"
              data-testid="filter-pill-all"
              onClick={() => setOutcomeFilter('all')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                outcomeFilter === 'all'
                  ? 'bg-white text-blue-700 shadow-xs dark:bg-blue-600 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              All ({totalCount})
            </button>
            <button
              type="button"
              data-testid="filter-pill-passed"
              onClick={() => setOutcomeFilter('passed')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                outcomeFilter === 'passed'
                  ? 'bg-white text-emerald-700 shadow-xs dark:bg-emerald-600 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Passed ({passedCount})
            </button>
            <button
              type="button"
              data-testid="filter-pill-failed"
              onClick={() => setOutcomeFilter('failed')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                outcomeFilter === 'failed'
                  ? 'bg-white text-red-700 shadow-xs dark:bg-red-600 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Failed ({failedCount})
            </button>
          </div>

          {/* Expand/Collapse All Buttons */}
          <div className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-slate-200 dark:border-slate-800 text-xs">
            <button
              type="button"
              onClick={expandAll}
              className="px-2 py-1 rounded text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
            >
              Expand All
            </button>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <button
              type="button"
              onClick={collapseAll}
              className="px-2 py-1 rounded text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
            >
              Collapse All
            </button>
          </div>
        </div>
      </div>

      {/* Runs Table */}
      {filteredRuns.length > 0 ? (
        <div className="overflow-x-auto w-full">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50/75 dark:border-slate-800 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th scope="col" className="w-10 px-3 py-3 text-center">
                  <span className="sr-only">Toggle details</span>
                </th>
                <th scope="col" className="px-4 py-3">
                  Run ID & Release Name
                </th>
                <th scope="col" className="px-4 py-3">
                  Commit & Branch
                </th>
                <th scope="col" className="px-4 py-3">
                  Trigger
                </th>
                <th scope="col" className="px-4 py-3">
                  Status
                </th>
                <th scope="col" className="px-4 py-3">
                  Duration
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredRuns.map((run) => {
                const isExpanded = expandedRunIds.has(run.id);

                return (
                  <React.Fragment key={run.id}>
                    <tr
                      data-testid={`run-row-${run.id}`}
                      onClick={() => toggleRun(run.id)}
                      tabIndex={0}
                      role="button"
                      aria-expanded={isExpanded}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleRun(run.id);
                        }
                      }}
                      className={`cursor-pointer transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40 ${
                        isExpanded
                          ? 'bg-blue-50/20 dark:bg-blue-950/10'
                          : ''
                      }`}
                    >
                      {/* Chevron Toggle */}
                      <td className="px-3 py-3 text-center">
                        <button
                          type="button"
                          aria-label={isExpanded ? `Collapse run #${run.id}` : `Expand run #${run.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleRun(run.id);
                          }}
                          className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-700/60"
                        >
                          {isExpanded ? (
                            <ChevronDown className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </button>
                      </td>

                      {/* Run ID & Name */}
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm text-blue-600 dark:text-blue-400 font-bold">
                            #{run.id}
                          </span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                            {run.label}
                          </span>
                        </div>
                        <span className="block text-xs text-slate-600 dark:text-slate-300 font-normal mt-0.5">
                          {run.name}
                        </span>
                      </td>

                      {/* Commit & Branch */}
                      <td className="px-4 py-3 font-mono">
                        <div className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200 font-medium">
                          <GitCommit className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          <span>{run.commitHash}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
                          <GitBranch className="h-3 w-3" aria-hidden="true" />
                          <span>{run.branch}</span>
                        </div>
                      </td>

                      {/* Trigger */}
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400 max-w-xs truncate">
                        <span>{run.triggeredBy}</span>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3">
                        <StatusBadge status={run.status} />
                      </td>

                      {/* Duration */}
                      <td className="px-4 py-3 font-mono font-medium">
                        <div className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                          <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          <span>{run.duration}</span>
                        </div>
                      </td>

                      {/* Action */}
                      <td className="px-4 py-3 text-right">
                        <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                          {isExpanded ? 'Hide Gates' : 'View Gates'}
                        </span>
                      </td>
                    </tr>

                    {/* Expandable Sub-Row */}
                    {isExpanded && (
                      <tr className="bg-slate-50/40 dark:bg-slate-900/30">
                        <td colSpan={7} className="px-4 py-4 sm:px-6">
                          <RunStageDetails run={run} stages={stages} />
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* Empty Search / Filter State */
        <div
          data-testid="runs-empty-state"
          className="p-8 text-center text-slate-500 dark:text-slate-400"
        >
          <AlertCircle className="mx-auto h-8 w-8 text-slate-400 mb-2" aria-hidden="true" />
          <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
            No pipeline runs match your criteria
          </h4>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Try adjusting your search query or reset the filter to view all historical runs.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Search & Filters</span>
          </button>
        </div>
      )}
    </div>
  );
};

