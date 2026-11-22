/**
 * GateRail Overview Page
 * Primary operations center dashboard view adhering to DESIGN_BRIEF_v2.md:
 * - Breadcrumb: Home > Dashboard > Overview, H1, description
 * - 4 Gradient KPI cards with count-up animation and hover lift
 * - Row of 6 Quick-Link navigation cards with line icons and subtitles
 * - Gate Rail with run chips (#42 to #38) and interactive Replay simulation
 * - Before / After Scrubber with morphing metric bars and derived headline
 * - Remediation Progress Donut Rings per security tool
 * - Pipeline Duration Trend Area Chart (Recharts)
 * - Latest Runs execution log table
 */

import React from 'react';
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

export const OverviewPage: React.FC = () => {
  return (
    <div className="space-y-8 pb-12">
      {/* 1. Page Header with Breadcrumb */}
      <PageHeader
        title="Overview"
        section="Dashboard"
        description="Continuous security operations center monitoring automated CI/CD pipeline gates and Kyverno admission policy decisions."
      />

      {/* 2. Four Gradient KPI Cards Row */}
      <section aria-label="Key Performance Indicators" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <KpiCard
          label="Critical CVEs"
          figure={0}
          previousFigure={12}
          tool="Trivy"
          gradient="orange-red"
          changeDirection="down"
          changeText="12 eliminated vs baseline #38"
          definition="Container image vulnerabilities with CVSS >= 9.0 that halt CI/CD builds immediately."
        />
        <KpiCard
          label="Leaked Secrets"
          figure={0}
          previousFigure={4}
          tool="Gitleaks"
          gradient="amber"
          changeDirection="down"
          changeText="4 blocked vs baseline #38"
          definition="Hardcoded AWS access keys, database passwords, and private tokens detected in git history."
        />
        <KpiCard
          label="Misconfigurations"
          figure={3}
          previousFigure={31}
          tool="Checkov"
          gradient="blue"
          changeDirection="down"
          changeText="28 fixed vs baseline #38"
          definition="Infrastructure-as-Code violations across Terraform and Kubernetes manifests."
        />
        <KpiCard
          label="Added Gate Time"
          figure="+6m 33s"
          previousFigure="32s"
          tool="Pipeline Gates"
          gradient="cyan"
          changeDirection="up"
          changeText="Overhead for 6 automated gates"
          definition="Execution time added across all 6 verification stages (total run time: 7m 05s vs 32s baseline)."
        />
      </section>

      {/* 3. Six Quick-Link Cards Row */}
      <section aria-label="Quick Navigation" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <QuickLinkCard
          to="/runs"
          title="Pipeline Runs"
          subtitle="5 runs (#42–#38), logs"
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
        <GateRail />
      </section>

      {/* 5. Signature Interaction 2: Before / After Scrubber */}
      <section aria-label="Security Remediation Delta Scrubber">
        <BeforeAfterScrubber />
      </section>

      {/* 6. Charts & Deep Analysis Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tool Remediation Donut Rings */}
        <ChartCard
          title="Remediation Progress by Security Tool"
          icon={PieChart}
          viewDetailsTo="/stages"
          viewDetailsLabel="View stage breakdown"
          takeawayCaption="52 of 55 tracked issues (94.5%) remediated across the 6 pipeline gates."
        >
          <RemediationDonutRings />
        </ChartCard>

        {/* Pipeline Duration Trend Area Chart */}
        <ChartCard
          title="Pipeline Duration Trend (Run #38 to #42)"
          icon={Activity}
          viewDetailsTo="/runs"
          viewDetailsLabel="View all runs"
          takeawayCaption="Security gates add +6m 33s to run #42, preventing insecure production releases."
        >
          <PipelineDurationChart />
        </ChartCard>
      </div>

      {/* 7. Latest Runs Summary Table Card */}
      <ChartCard
        title="Recent Pipeline Executions"
        icon={History}
        viewDetailsTo="/runs"
        viewDetailsLabel="View full history"
        takeawayCaption="Run #42 passed all 6 gates with Cosign KMS image signature verified."
      >
        <LatestRunsCard />
      </ChartCard>
    </div>
  );
};
