/**
 * GateRail Overview Page
 * Primary operations center dashboard view adhering to DESIGN_BRIEF_v2.md and M2 architecture:
 * - Breadcrumb: Home > Dashboard > Overview, H1, description
 * - Asynchronous data fetching via useAsync from summaryService and runService
 * - Loading state with SkeletonLoader, Error state with retry, and EmptyState fallback
 * - 4 Gradient KPI cards with count-up animation and hover lift reading from services layer
 * - Row of 6 Quick-Link navigation cards with line icons and subtitles
 * - Gate Rail with run chips (#42 to #38) and interactive Replay simulation
 * - Before / After Scrubber with morphing metric bars and derived headline
 * - Remediation Progress Donut Rings per security tool with accessible table
 * - Pipeline Duration Trend Area Chart (Recharts) with toggle filters and accessible table
 * - Latest Runs execution log table
 * - Lessons from the Results comparative table with qualitative viva insights
 */

import React, { useCallback } from 'react';
import {
  GitBranch,
  ShieldAlert,
  Layers,
  Lock,
  CheckSquare,
  FileCheck2,
  PieChart,
  Activity,
  History,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { KpiCard } from '../../components/common/KpiCard';
import { QuickLinkCard } from '../../components/common/QuickLinkCard';
import { ChartCard } from '../../components/common/ChartCard';
import { GateRail } from '../../components/mission-control/GateRail';
import { BeforeAfterScrubber } from '../../components/mission-control/BeforeAfterScrubber';
import { RemediationDonutRings } from '../../components/charts/RemediationDonutRings';
import { PipelineDurationChart } from '../../components/charts/PipelineDurationChart';
import { LatestRunsCard } from '../../components/common/LatestRunsCard';
import { LessonsTable } from '../../components/common/LessonsTable';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { EmptyState } from '../../components/common/EmptyState';
import { useAsync } from '../../hooks/useAsync';
import { summaryService } from '../../services/summaryService';
import { runService } from '../../services/runService';
import { MetricSummary, Run } from '../../types/models';

interface OverviewData {
  summary: MetricSummary;
  runs: Run[];
}

export const OverviewPage: React.FC = () => {
  // Fetch summary and runs concurrently through the services layer
  const fetchOverviewData = useCallback(async (): Promise<OverviewData> => {
    const [summary, runs] = await Promise.all([
      summaryService.getSummary(),
      runService.getRuns(),
    ]);
    return { summary, runs };
  }, []);

  const { data, loading, error, execute } = useAsync<OverviewData>(fetchOverviewData, true);

  return (
    <div className="space-y-8 pb-12 w-full max-w-full min-w-0 overflow-hidden">
      {/* 1. Page Header with Breadcrumb */}
      <PageHeader
        title="Overview"
        section="Dashboard"
        description="Continuous security operations center monitoring automated CI/CD pipeline gates and Kyverno admission policy decisions."
      />

      {/* Loading State */}
      {loading && (
        <div data-testid="overview-loading-state" className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <SkeletonLoader count={1} className="h-40 w-full" />
            <SkeletonLoader count={1} className="h-40 w-full" />
            <SkeletonLoader count={1} className="h-40 w-full" />
            <SkeletonLoader count={1} className="h-40 w-full" />
          </div>
          <SkeletonLoader count={1} className="h-64 w-full" />
          <SkeletonLoader count={1} className="h-96 w-full" />
        </div>
      )}

      {/* Error State with Retry Button */}
      {error && !loading && (
        <ErrorState
          title="Failed to Load Dashboard Overview"
          message={error.message}
          onRetry={execute}
        />
      )}

      {/* Empty State */}
      {!loading && !error && !data && (
        <EmptyState
          title="No Dashboard Data Available"
          description="The services layer returned no metrics. Trigger a pipeline execution or check mock configuration."
          actionLabel="Retry"
          onAction={execute}
        />
      )}

      {/* Main Resolved Content */}
      {!loading && !error && data && (
        <>
          {/* 2. Four Gradient KPI Cards Row (Reading dynamically from services layer) */}
          <section
            aria-label="Key Performance Indicators"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
          >
            {data.summary.kpis.map((kpi) => (
              <KpiCard
                key={kpi.id}
                label={kpi.label}
                figure={kpi.figure}
                previousFigure={kpi.previousFigure}
                tool={kpi.tool}
                definition={kpi.definition}
                gradient={kpi.gradient}
                changeDirection={kpi.changeDirection}
                changeText={kpi.changeText}
                outcome={kpi.outcome}
              />
            ))}
          </section>

          {/* 3. Six Quick-Link Cards in Balanced 3-Column Grid */}
          <section
            aria-label="Quick Navigation"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4"
          >
            <QuickLinkCard
              to="/runs"
              title="Pipeline Runs"
              subtitle={`${data.runs.length} runs (#42–#38), logs`}
              icon={GitBranch}
              iconColorClass="text-blue-600 dark:text-blue-400"
              iconBgClass="bg-blue-50 dark:bg-blue-950/40"
            />
            <QuickLinkCard
              to="/findings"
              title="Findings"
              subtitle="55 tracked issues & fixes"
              icon={ShieldAlert}
              iconColorClass="text-rose-600 dark:text-rose-400"
              iconBgClass="bg-rose-50 dark:bg-rose-950/40"
            />
            <QuickLinkCard
              to="/stages"
              title="Stage Analysis"
              subtitle="Deep dives into 6 tools"
              icon={Layers}
              iconColorClass="text-indigo-600 dark:text-indigo-400"
              iconBgClass="bg-indigo-50 dark:bg-indigo-950/40"
            />
            <QuickLinkCard
              to="/checklist"
              title="Fix Checklist"
              subtitle="Prioritized fix roadmap"
              icon={CheckSquare}
              iconColorClass="text-emerald-600 dark:text-emerald-400"
              iconBgClass="bg-emerald-50 dark:bg-emerald-950/40"
            />
            <QuickLinkCard
              to="/policy"
              title="Runtime Policy"
              subtitle="Kyverno admission simulator"
              icon={Lock}
              iconColorClass="text-purple-600 dark:text-purple-400"
              iconBgClass="bg-purple-50 dark:bg-purple-950/40"
            />
            <QuickLinkCard
              to="/evidence"
              title="Evidence"
              subtitle="Audit-ready signed reports"
              icon={FileCheck2}
              iconColorClass="text-cyan-600 dark:text-cyan-400"
              iconBgClass="bg-cyan-50 dark:bg-cyan-950/40"
            />
          </section>

          {/* 4. Signature Interaction 1: Gate Rail */}
          <section aria-label="Pipeline Gate Rail Execution">
            <GateRail stages={data.summary.stages} runs={data.runs} />
          </section>

          {/* 5. Signature Interaction 2: Before / After Scrubber */}
          <section aria-label="Security Remediation Delta Scrubber">
            <BeforeAfterScrubber
              metrics={data.summary.trackedMetrics}
              addedTimeFormatted={data.summary.timing.formattedAdded}
            />
          </section>

          {/* 6. Charts & Deep Analysis Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Tool Remediation Donut Rings */}
            <ChartCard
              title="Remediation Progress by Security Tool"
              icon={PieChart}
              viewDetailsTo="/stages"
              viewDetailsLabel="View stage breakdown"
              takeawayCaption={`${data.summary.headline.totalEliminated} of ${data.summary.headline.totalTracked} tracked issues (${data.summary.headline.eliminatedPercentage}%) remediated across the 6 pipeline gates.`}
            >
              <RemediationDonutRings remediations={data.summary.toolRemediations} />
            </ChartCard>

            {/* Pipeline Duration Trend Area Chart */}
            <ChartCard
              title="Pipeline Duration Trend (Run #38 to #42)"
              icon={Activity}
              viewDetailsTo="/runs"
              viewDetailsLabel="View all runs"
              takeawayCaption={`Security gates add ${data.summary.timing.formattedAdded} to run #${data.summary.latestRun.id}, preventing insecure production releases.`}
            >
              <PipelineDurationChart runs={data.runs} />
            </ChartCard>
          </div>

          {/* 7. Latest Runs Summary Table Card */}
          <ChartCard
            title="Recent Pipeline Executions"
            icon={History}
            viewDetailsTo="/runs"
            viewDetailsLabel="View full history"
            takeawayCaption={`Run #${data.summary.latestRun.id} passed all 6 gates with Cosign KMS image signature verified.`}
          >
            <LatestRunsCard runs={data.runs} />
          </ChartCard>

          {/* 8. Lessons from the Results Table Card */}
          <LessonsTable summary={data.summary} />
        </>
      )}
    </div>
  );
};
