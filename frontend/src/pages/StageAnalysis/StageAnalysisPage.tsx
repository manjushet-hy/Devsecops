/**
 * Stage Analysis Page
 * Deep dive into individual tool metrics, gate rules, and historical scan trends.
 */

import React from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { PlaceholderEmptyState } from '../../components/common/PlaceholderEmptyState';

export const StageAnalysisPage: React.FC = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Pipeline Stage Analysis"
        description="Tool tabs displaying gate rules, before-and-after breakdowns, and scan trends."
      />

      <PlaceholderEmptyState
        title="Tool Breakdown & Trend Analysis"
        milestone="Coming in Milestone M5"
        description="Dedicated tabs for Gitleaks, SonarCloud, Checkov, Trivy, Cosign, Kyverno, and ZAP featuring historical trends and prevention advice."
        illustrationType="stages"
      />
    </div>
  );
};
