/**
 * Evidence Page (Milestone M7)
 * Comprehensive compliance audit table listing official machine-readable
 * reports, cryptographic signatures, and scan artifacts from Run #42.
 */

import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { EvidenceOverviewCards } from './components/EvidenceOverviewCards';
import { EvidenceTable } from './components/EvidenceTable';
import { ArtifactDetailModal } from './components/ArtifactDetailModal';
import { SupplyChainVivaCallout } from './components/SupplyChainVivaCallout';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { useAsync } from '../../hooks/useAsync';
import { evidenceService } from '../../services/evidenceService';
import { EvidenceItem } from '../../types/models';

export const EvidencePage: React.FC = () => {
  const { data: evidence, loading, error, execute: reloadEvidence } = useAsync<EvidenceItem[]>(
    () => evidenceService.getEvidence()
  );

  const [selectedArtifact, setSelectedArtifact] = useState<EvidenceItem | null>(null);

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in" role="status" aria-busy="true" data-testid="evidence-loading-state">
        <PageHeader
          title="Security Evidence & Audit Artifacts"
          description="Official compliance artifacts from Run #42 across all security gates."
          section="Reports"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SkeletonLoader className="h-28" />
          <SkeletonLoader className="h-28" />
          <SkeletonLoader className="h-28" />
          <SkeletonLoader className="h-28" />
        </div>
        <SkeletonLoader className="h-64" />
      </div>
    );
  }

  if (error || !evidence) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title="Security Evidence & Audit Artifacts"
          description="Official compliance artifacts from Run #42 across all security gates."
          section="Reports"
        />
        <ErrorState
          title="Failed to load compliance evidence"
          message={error?.message || 'An unexpected error occurred while fetching audit artifacts.'}
          onRetry={reloadEvidence}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Security Evidence & Audit Artifacts"
        description="Sample pipeline reports (Gitleaks, Checkov, Trivy JSON, ZAP, SonarCloud, Cosign, Kyverno) modeling Run #42 across all gates."
        section="Reports"
      />

      {/* Top 4 KPI Indicator Cards */}
      <EvidenceOverviewCards totalArtifacts={evidence.length} />

      {/* Official Evidence Table */}
      <EvidenceTable
        evidence={evidence}
        onSelectArtifact={(artifact) => setSelectedArtifact(artifact)}
      />

      {/* Academic Viva Defense Callout */}
      <SupplyChainVivaCallout />

      {/* Artifact Payload Inspector Modal */}
      <ArtifactDetailModal
        artifact={selectedArtifact}
        onClose={() => setSelectedArtifact(null)}
      />
    </div>
  );
};
