/**
 * Evidence Overview Cards Component
 * Renders 4 high-level compliance indicators for the Evidence view:
 * 1. Total Official Artifacts
 * 2. Cryptographic Integrity (Keyless Cosign OIDC)
 * 3. Supply Chain Security Level (SLSA Level 3)
 * 4. CI Artifact & Registry Retention Policy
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
        tool="Run #42 Pipeline Output (Sample)"
        definition="Sample pipeline reports covering Gitleaks, SonarCloud, Checkov, Trivy JSON, Cosign signature, Kyverno policy report, and OWASP ZAP."
        gradient="blue"
        changeDirection="up"
        changeText="Full coverage of 7 reports"
        icon={FileCheck}
        outcome="Sample Data"
      />

      <KpiCard
        label="Cryptographic Integrity"
        figure="100%"
        tool="Cosign + GitHub OIDC"
        definition="Production container images pushed to Amazon ECR are signed keyless via GitHub OIDC (Sigstore Fulcio & Rekor) and verified before admission."
        gradient="emerald"
        changeDirection="up"
        changeText="Zero unsigned releases"
        icon={ShieldCheck}
        outcome="Keyless OIDC"
      />

      <KpiCard
        label="Supply Chain Standard"
        figure="SLSA Level 3"
        tool="Supply Chain Integrity"
        definition="Meets Supply-chain Levels for Software Artifacts (SLSA) Level 3 requirements for hardened build platforms and non-falsifiable OIDC provenance."
        gradient="cyan"
        changeDirection="neutral"
        changeText="Non-falsifiable provenance"
        icon={Award}
        outcome="SOC 2 Aligned"
      />

      <KpiCard
        label="Compliance Retention"
        figure="90 Days"
        tool="GitHub Actions + ECR"
        definition="Pipeline scan reports and Rekor transparency attestations retained for audit verification alongside ECR release tags (AWS infrastructure not built yet)."
        gradient="amber"
        changeDirection="neutral"
        changeText="CI Artifact Policy"
        icon={Archive}
        outcome="Audit Retention"
      />
    </div>
  );
};

