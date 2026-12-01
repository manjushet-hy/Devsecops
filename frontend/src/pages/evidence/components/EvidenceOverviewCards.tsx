/**
 * Evidence Overview Cards Component
 * Renders 4 high-level compliance indicators for the Evidence view:
 * 1. Total Official Artifacts
 * 2. Cryptographic Integrity (Cosign KMS)
 * 3. Supply Chain Security Level (SLSA Level 3)
 * 4. Audit Retention Policy (AWS S3 Glacier Object Lock)
 */

import React from 'react';
import { ShieldCheck, FileCheck, Award, Archive } from 'lucide-react';
import { KpiCard } from '../../../components/common/KpiCard';

export interface EvidenceOverviewCardsProps {
  totalArtifacts: number;
}

export const EvidenceOverviewCards: React.FC<EvidenceOverviewCardsProps> = ({
  totalArtifacts,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <KpiCard
        label="Compliance Artifacts"
        figure={totalArtifacts}
        tool="Run #42 Pipeline Output"
        definition="Official machine-readable security reports, SARIF logs, and cryptographic signatures generated during pipeline execution."
        gradient="blue"
        changeDirection="up"
        changeText="Full coverage of 6 stages"
        icon={FileCheck}
        outcome="Audit Ready"
      />

      <KpiCard
        label="Cryptographic Integrity"
        figure="100%"
        tool="Cosign + AWS KMS"
        definition="All production container images and SBOMs signed with asymmetric AWS KMS keys and verified before admission."
        gradient="emerald"
        changeDirection="up"
        changeText="Zero unsigned releases"
        icon={ShieldCheck}
        outcome="Fully Attested"
      />

      <KpiCard
        label="Supply Chain Standard"
        figure="SLSA Level 3"
        tool="Supply Chain Integrity"
        definition="Meets Supply-chain Levels for Software Artifacts (SLSA) Level 3 requirements for hardened build platforms and non-falsifiable provenance."
        gradient="cyan"
        changeDirection="neutral"
        changeText="Non-falsifiable provenance"
        icon={Award}
        outcome="SOC 2 Aligned"
      />

      <KpiCard
        label="Compliance Retention"
        figure="90 Days"
        tool="AWS S3 Glacier Vault"
        definition="Immutable object-locked compliance archive ensuring audit reports cannot be deleted or tampered with by any IAM role."
        gradient="amber"
        changeDirection="neutral"
        changeText="WORM Object Lock Active"
        icon={Archive}
        outcome="Immutable Archive"
      />
    </div>
  );
};

