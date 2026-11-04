/**
 * Stage Analysis Page Placeholder
 * Will provide tool tabs (Gitleaks, SonarCloud, Checkov, Trivy, Cosign, Kyverno, ZAP)
 * with gate rules, summary tiles, before/after charts, scan trends, and common mistake advice in Milestone M5.
 */

import React from 'react';
import { Card } from '../../components/common/Card';

export const StageAnalysisPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Stage-by-Stage Tool Analysis
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Deep dive into the 7 pipeline stages and tools with gate thresholds and historical trendlines.
        </p>
      </header>

      <Card title="Stage Analysis Tabs" subtitle="Milestone M5 Target">
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Individual tool tabs for Gitleaks, SonarCloud, Checkov, Trivy, Cosign, Kyverno, and OWASP ZAP
          displaying gate thresholds, summary metrics, before-vs-after breakdown charts, and
          pedagogical prevention notes from static content will activate in Milestone M5.
        </p>
      </Card>
    </div>
  );
};
