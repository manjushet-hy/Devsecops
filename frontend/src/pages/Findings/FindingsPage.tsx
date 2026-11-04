/**
 * Findings Page
 * Searchable, filterable catalog of security findings across pipeline tools.
 */

import React from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { PlaceholderEmptyState } from '../../components/common/PlaceholderEmptyState';

export const FindingsPage: React.FC = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Vulnerability & Compliance Findings"
        description="Filterable findings by tool and severity with root-cause context and actionable advice."
      />

      <PlaceholderEmptyState
        title="Findings Catalog & Filter System"
        milestone="Coming in Milestone M4"
        description="Interactive filtering across Gitleaks, SonarCloud, Checkov, Trivy, and ZAP with severity sorting and remediation guidance."
        illustrationType="findings"
      />
    </div>
  );
};
