/**
 * Executive Security Overview Page
 * Displays high-level security posture comparing vulnerable baseline vs. remediated pipeline.
 * Utilizes the product-grade KPI card pattern with outcome chips and tabular numbers.
 */

import React from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { KpiCard } from '../../components/common/KpiCard';
import { Card } from '../../components/common/Card';

export const OverviewPage: React.FC = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Canonical Page Header (Single title per view) */}
      <PageHeader
        title="Executive Security Overview"
        description="Continuous policy verification comparing vulnerable baseline vs. remediated pipeline."
      />

      {/* KPI Cards Grid showcasing the Product-Grade Pattern */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <KpiCard
          label="Critical CVEs"
          figure={0}
          previousFigure={12}
          changeChip="-100%"
          tool="Trivy"
          definition="Known Common Vulnerabilities and Exposures in base image and application packages; 0 critical allowed."
          outcome="Resolved"
          miniBarPercent={100}
        />

        <KpiCard
          label="Leaked Secrets"
          figure={0}
          previousFigure={4}
          changeChip="-100%"
          tool="Gitleaks"
          definition="Hardcoded AWS credentials, private keys, or API tokens blocked before merge."
          outcome="Resolved"
          miniBarPercent={100}
        />

        <KpiCard
          label="Latest Run Status"
          figure="Run #42"
          tool="GitHub Actions"
          definition="End-to-end automated pipeline validation across six continuous security gates."
          outcome="Gate passed"
          miniBarPercent={100}
        />
      </div>

      {/* Preview Container for Milestone M2 Features */}
      <Card
        title="Pipeline Gate Architecture"
        subtitle="End-to-end enforcement from commit to Kubernetes admission"
      >
        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800/80 dark:bg-slate-900/40">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Active Gates: Gitleaks ➔ SonarCloud ➔ Checkov ➔ Trivy ➔ Cosign ➔ Kyverno
            </span>
            <span className="font-mono text-xs text-blue-600 dark:text-blue-400">
              6 Pipeline Stages
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Interactive before-and-after comparison charts, 6 full KPI summary metrics, and the
            comprehensive &quot;Lessons from the results&quot; guidance table activate in <strong>Milestone M2</strong>.
          </p>
        </div>
      </Card>
    </div>
  );
};
