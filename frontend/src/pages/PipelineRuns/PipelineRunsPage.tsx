/**
 * Pipeline Runs Page Placeholder
 * Will present runs #42 to #38 with branch/commit metadata, expandable stage details,
 * and failure gate remediation callouts in Milestone M3.
 */

import React from 'react';
import { Card } from '../../components/common/Card';

export const PipelineRunsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Pipeline Runs & Security Gates
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Historical execution logs across GitHub Actions CI/CD pipeline runs (#42 down to #38).
        </p>
      </header>

      <Card title="Runs Audit Table" subtitle="Milestone M3 Target">
        <p className="text-xs text-slate-600 dark:text-slate-300">
          This view will render runs #42 (passed), #41 (failed at Trivy), #40 (failed at SonarCloud),
          #39 (failed at Gitleaks), and #38 (uncontrolled baseline) with expandable stage drawers
          and gate stopping remediation guides.
        </p>
      </Card>
    </div>
  );
};
