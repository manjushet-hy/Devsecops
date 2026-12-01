/**
 * GateRail Pipeline Runs & Security Gates Page (Milestone M3)
 * Comprehensive operations view tracking CI/CD execution history (#42 to #38 baseline):
 * - PageHeader with breadcrumbs and title
 * - Summary metric tiles (Runs count, Enforcement rate, Total duration, Compute saved)
 * - Pipeline duration area chart with filters
 * - Interactive runs table with expandable 6-gate execution rail
 * - Failure root cause and "How to Avoid Next Time" developer guidance cards
 * - Fail-Secure Architecture academic viva callout
 */

import React, { useCallback } from 'react';
import {
  History,
  ShieldCheck,
  Clock,
  Zap,
  Activity,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { ChartCard } from '../../components/common/ChartCard';
import { PipelineDurationChart } from '../../components/charts/PipelineDurationChart';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { EmptyState } from '../../components/common/EmptyState';
import { PipelineRunsTable } from './components/PipelineRunsTable';
import { FailSecureCallout } from './components/FailSecureCallout';
import { useAsync } from '../../hooks/useAsync';
import { runService } from '../../services/runService';
import { summaryService } from '../../services/summaryService';
import { Run, MetricSummary } from '../../types/models';
import { MOCK_STAGES } from '../../services/mockData';

interface PipelineRunsData {
  runs: Run[];
  summary?: MetricSummary;
}

export const PipelineRunsPage: React.FC = () => {
  // Fetch runs and summary concurrently from services layer
  const fetchRunsData = useCallback(async (): Promise<PipelineRunsData> => {
    const [runs, summary] = await Promise.all([
      runService.getRuns(),
      summaryService.getSummary().catch(() => undefined),
    ]);
    return { runs, summary };
  }, []);

  const { data, loading, error, execute } = useAsync<PipelineRunsData>(fetchRunsData);

  if (loading) {
    return (
      <div data-testid="pipeline-runs-loading-state" className="space-y-6 animate-fade-in">
        <PageHeader
          title="Pipeline Runs & Security Gates"
          description="Historical execution logs across GitHub Actions CI/CD runs (#42 down to #38 baseline)."
          section="Dashboard"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SkeletonLoader className="h-28" />
          <SkeletonLoader className="h-28" />
          <SkeletonLoader className="h-28" />
          <SkeletonLoader className="h-28" />
        </div>
        <SkeletonLoader className="h-80" />
        <SkeletonLoader className="h-96" />
      </div>
    );
  }

  if (error || !data || !data.runs) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title="Pipeline Runs & Security Gates"
          description="Historical execution logs across GitHub Actions CI/CD runs (#42 down to #38 baseline)."
          section="Dashboard"
        />
        <ErrorState
          title="Failed to load pipeline runs"
          message={error?.message || 'Unable to retrieve execution records from the API services layer.'}
          onRetry={execute}
        />
      </div>
    );
  }

  const { runs } = data;

  if (runs.length === 0) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title="Pipeline Runs & Security Gates"
          description="Historical execution logs across GitHub Actions CI/CD runs (#42 down to #38 baseline)."
          section="Dashboard"
        />
        <EmptyState
          title="No Pipeline Runs Available"
          description="No historical CI/CD pipeline execution logs were found."
          actionLabel="Refresh Runs"
          onAction={execute}
        />
      </div>
    );
  }

  // Calculate executive summary figures from the runs dataset
  const totalRuns = runs.length;
  const passedRuns = runs.filter((r) => r.status === 'Passed').length;
  const failedRuns = runs.filter((r) => r.status === 'Failed').length;
  const latestRun = runs.find((r) => r.id === 42) || runs[0];

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Page Header */}
      <PageHeader
        title="Pipeline Runs & Security Gates"
        description="Historical execution logs across GitHub Actions CI/CD runs (#42 down to #38 baseline) with stage-by-stage gate enforcement."
        section="Dashboard"
      />

      {/* Top Metric Summary Cards */}
      <section
        aria-label="Pipeline Runs Executive Metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {/* Card 1: Total Runs */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E]">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Historical Runs</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
              <History className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {totalRuns}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              ({passedRuns} passed, {failedRuns} blocked)
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            From #38 (unprotected baseline) to #42 (production release)
          </p>
        </div>

        {/* Card 2: Fail-Secure Enforcement Rate */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E]">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Gate Enforcement</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
              100%
            </span>
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
              Fail-Secure
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            All 3 policy violations intercepted and blocked prior to deploy
          </p>
        </div>

        {/* Card 3: Hardened Release Duration */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E]">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Production Duration</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-50 text-cyan-600 dark:bg-cyan-950/40 dark:text-cyan-400">
              <Clock className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {latestRun.duration}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              (Run #{latestRun.id})
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            +6m 33s gate overhead across all 6 automated checkpoints
          </p>
        </div>

        {/* Card 4: Fail-Fast Compute Savings */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E]">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Compute Saved</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
              <Zap className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
              ~15m
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              saved
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Downstream stages skipped upon early gate failure
          </p>
        </div>
      </section>

      {/* Pipeline Duration Trend Chart */}
      <ChartCard
        title="Pipeline Run Duration & Gate Overhead Trends"
        icon={Activity}
        takeawayCaption="Failing early at Gitleaks (12s), SonarCloud (1m 17s), or Trivy (2m 57s) terminates the pipeline immediately, protecting production while conserving runner minutes."
      >
        <PipelineDurationChart runs={runs} />
      </ChartCard>

      {/* Comprehensive Pipeline Runs Table with Expandable Gates */}
      <section aria-label="Pipeline Runs Execution Table" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Historical Execution Audit Logs
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Click any row to inspect gate breakdown and failure advice
          </span>
        </div>

        <PipelineRunsTable runs={runs} stages={MOCK_STAGES} />
      </section>

      {/* Fail-Secure Architecture Viva Callout */}
      <FailSecureCallout />
    </div>
  );
};
