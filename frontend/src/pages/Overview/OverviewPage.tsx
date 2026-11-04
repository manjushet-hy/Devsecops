/**
 * Overview Page Placeholder
 * Will host the Before vs. After metric cards, interactive chart with Both/Before/After toggle,
 * latest pipeline run banner (#42), and the Lessons Learned table in Milestone M2.
 */

import React from 'react';
import { Card } from '../../components/common/Card';
import { SeverityBadge } from '../../components/common/SeverityBadge';
import { StatusBadge } from '../../components/common/StatusBadge';

export const OverviewPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Executive Security Overview
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Continuous policy verification comparing vulnerable baseline vs. remediated pipeline.
        </p>
      </header>

      {/* Scaffold Metric Preview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card title="Critical CVEs" subtitle="Container image scan (Trivy)">
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-red-600 line-through">12</span>
              <span className="text-sm font-semibold text-slate-400">➔</span>
              <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                0
              </span>
            </div>
            <SeverityBadge severity="Critical" />
          </div>
          <p className="mt-2 text-[11px] text-slate-500">Target gate: 0 critical vulnerabilities allowed</p>
        </Card>

        <Card title="Leaked Secrets" subtitle="Commit analysis (Gitleaks)">
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-red-600 line-through">4</span>
              <span className="text-sm font-semibold text-slate-400">➔</span>
              <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                0
              </span>
            </div>
            <SeverityBadge severity="Critical" />
          </div>
          <p className="mt-2 text-[11px] text-slate-500">AWS credentials & private keys detected and purged</p>
        </Card>

        <Card title="Latest Run Status" subtitle="GitHub Actions Gate #42">
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-slate-900 dark:text-slate-100">Run #42</span>
            <StatusBadge status="Passed" />
          </div>
          <p className="mt-2 text-[11px] text-slate-500">All 7 security gates validated successfully</p>
        </Card>
      </div>

      <Card title="Overview Milestone Status" subtitle="Milestone M1 Scaffolding Complete">
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Design system tokens, navigation shell, and theme provider successfully mounted.
          Complete interactive comparison charts, 6 before/after metric cards, and lessons learned
          table will activate in <strong>Milestone M2: Overview</strong>.
        </p>
      </Card>
    </div>
  );
};
