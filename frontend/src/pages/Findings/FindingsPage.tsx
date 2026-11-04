/**
 * Findings Page Placeholder
 * Will present filterable, searchable findings across tools and severities,
 * including why each finding matters and how to avoid it in Milestone M4.
 */

import React from 'react';
import { Card } from '../../components/common/Card';

export const FindingsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Vulnerability & Compliance Findings
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Prioritized inventory of 16 security findings with remediation guidance and root cause analysis.
        </p>
      </header>

      <Card title="Findings Filter & Catalog" subtitle="Milestone M4 Target">
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Interactive filtering by tool (Gitleaks, SonarCloud, Checkov, Trivy, ZAP) and severity
          (Critical, High, Medium, Low), text search, and root-cause explanations with remediation
          steps will activate in Milestone M4.
        </p>
      </Card>
    </div>
  );
};
