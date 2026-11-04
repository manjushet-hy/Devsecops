/**
 * Pipeline Runs Page
 * Displays audit history across CI/CD runs (#42 down to #38 baseline) with expandable stage details.
 */

import React from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { PlaceholderEmptyState } from '../../components/common/PlaceholderEmptyState';

export const PipelineRunsPage: React.FC = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Pipeline Runs & Security Gates"
        description="Historical execution logs across GitHub Actions CI/CD runs (#42 down to #38 baseline)."
      />

      <PlaceholderEmptyState
        title="Pipeline Runs Audit Table"
        milestone="Coming in Milestone M3"
        description="Run table with branch and commit metadata, expandable stage durations, and failure gate callouts explaining which gate blocked the run."
        illustrationType="runs"
      />
    </div>
  );
};
