/**
 * Runtime Policy Page
 * Kyverno admission log and interactive simulator evaluated via pure function.
 */

import React from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { PlaceholderEmptyState } from '../../components/common/PlaceholderEmptyState';

export const RuntimePolicyPage: React.FC = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Kyverno Runtime Admission Simulator"
        description="Kubernetes admission controller evaluation rejecting unsigned images, root containers, and unapproved registries."
      />

      <PlaceholderEmptyState
        title="Admission Decision Simulator & Cluster Log"
        milestone="Coming in Milestone M6"
        description="Interactive controls for image signature, container user, and registry with real-time ADMITTED or REJECTED decision feedback."
        illustrationType="policy"
      />
    </div>
  );
};
