/**
 * Evidence Page
 * Comprehensive compliance audit table listing official reports from the latest pipeline run.
 */

import React from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { PlaceholderEmptyState } from '../../components/common/PlaceholderEmptyState';

export const EvidencePage: React.FC = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Security Evidence & Audit Artifacts"
        description="Official compliance artifacts from Run #42 across all security gates."
      />

      <PlaceholderEmptyState
        title="Official Compliance Artifact Registry"
        milestone="Coming in Milestone M7"
        description="Audit table covering Gitleaks, Checkov, Trivy, ZAP, SonarCloud quality-gate status, Cosign signature, and Kyverno policy report."
        illustrationType="evidence"
      />
    </div>
  );
};
