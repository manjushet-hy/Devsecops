/**
 * Evidence Page Placeholder
 * Will provide the audit trail of reports from the latest run (Gitleaks, Checkov, Trivy,
 * ZAP, SonarCloud, Cosign, Kyverno) in Milestone M7.
 */

import React from 'react';
import { Card } from '../../components/common/Card';

export const EvidencePage: React.FC = () => {
  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Security Evidence & Audit Artifacts
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Official compliance artifacts from Run #42: Gitleaks, Checkov, Trivy, ZAP, SonarCloud, Cosign, and Kyverno.
        </p>
      </header>

      <Card title="Audit Artifact Registry" subtitle="Milestone M7 Target">
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Comprehensive table of scan reports, cryptographic signature proofs, admission logs, and
          compliance pass statuses will activate in Milestone M7.
        </p>
      </Card>
    </div>
  );
};
