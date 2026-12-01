/**
 * DeveloperPreventionCard Component (Milestone M5)
 * Details common developer pitfalls that cause the gate to fail,
 * actionable preventative engineering practices, and academic viva defense insights.
 */

import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { ToolAnalysis } from '../../../types/models';

export interface DeveloperPreventionCardProps {
  analysis: ToolAnalysis;
}

const getToolVivaRationale = (tool: string): string => {
  switch (tool.toLowerCase()) {
    case 'gitleaks':
      return 'Gitleaks runs as Gate 1 because scanning git commit history for high-entropy secrets takes only 12 seconds. Catching a committed credential at the boundary prevents leaking keys to public registries or remote runners before expensive build compute is allocated.';
    case 'sonarcloud':
      return 'SonarCloud enforces static application security testing (SAST) and quality gating on pull requests. It identifies code smells, architectural hotspots, and insecure functions (e.g. SQL concatenation) without requiring application compilation or runtime deployment.';
    case 'checkov':
      return 'Checkov scans Infrastructure-as-Code (Terraform, Dockerfile, Kubernetes) against CIS benchmarks. Remediating 28 misconfigurations before cloud provisioning eliminates infrastructure attack surfaces (e.g. unencrypted S3 buckets, root container privileges) before terraform apply executes.';
    case 'trivy':
      return 'Trivy scans container images for CVEs in both OS packages (Alpine/Debian) and language dependencies. Gate 3 enforces a strict zero-tolerance policy on CRITICAL vulnerabilities (e.g. Log4Shell CVE-2021-44228), halting builds if unpatched base layers are discovered.';
    case 'cosign':
      return 'Sigstore Cosign provides keyless cryptographic supply chain attestation. Validated OCI container images pushed to Amazon ECR are signed via GitHub Actions OIDC identity tokens (Fulcio and Rekor), creating tamper-evident provenance proving the image originated exclusively from this approved CI/CD workflow.';
    case 'kyverno':
      return 'Kyverno is a Kubernetes-native Policy-as-Code admission controller. Unlike Open Policy Agent (OPA) which requires learning the Rego domain language, Kyverno policies are authored as standard Kubernetes CRDs. It enforces runtime image verification and blocks unsigned or root containers at admission time.';
    case 'owasp zap':
    case 'zap':
      return 'OWASP ZAP dynamic application security testing (DAST) analyzes running HTTP endpoints in staging for OWASP Top 10 vulnerabilities (XSS, missing CSP/HSTS, CSRF). It validates the deployed system from an external attacker perspective, catching runtime configuration flaws that static scanners cannot observe.';
    default:
      return 'Automated security gates enforce policy-as-code throughout the software development lifecycle, transforming security from a late-stage barrier into continuous, automated guardrails.';
  }
};

export const DeveloperPreventionCard: React.FC<DeveloperPreventionCardProps> = ({ analysis }) => {
  const vivaRationale = getToolVivaRationale(analysis.tool);

  return (
    <div
      data-testid="developer-prevention-card"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E] space-y-5"
    >
      <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Developer Guidance & Viva Defense Insights
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Root cause avoidance checklists and academic rationale for {analysis.tool}.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Common Developer Mistake */}
        <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-4 dark:border-amber-900/40 dark:bg-amber-950/20 space-y-2">
          <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <h3 className="text-xs font-bold uppercase tracking-wider">
              Common Developer Mistake
            </h3>
          </div>
          <p
            data-testid="common-mistake-text"
            className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
          >
            {analysis.commonMistake}
          </p>
        </div>

        {/* How to Avoid */}
        <div className="rounded-xl border border-blue-200/80 bg-blue-50/40 dark:border-blue-900/40 dark:bg-blue-950/20 p-4 space-y-2">
          <div className="flex items-center gap-2 text-blue-800 dark:text-blue-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <h3 className="text-xs font-bold uppercase tracking-wider">
              How to Avoid (Remediation Practice)
            </h3>
          </div>
          <p
            data-testid="how-to-avoid-text"
            className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
          >
            {analysis.howToAvoid}
          </p>
        </div>
      </div>

      {/* Academic Viva Defense Note */}
      <div className="rounded-xl border border-purple-200/80 bg-purple-50/40 p-4 dark:border-purple-900/40 dark:bg-purple-950/20 space-y-2">
        <div className="flex items-center gap-2 text-purple-800 dark:text-purple-300">
          <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
          <h3 className="text-xs font-bold uppercase tracking-wider">
            Academic Viva Defense Insight: Why {analysis.tool}?
          </h3>
        </div>
        <p
          data-testid="viva-defense-text"
          className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
        >
          {vivaRationale}
        </p>
      </div>
    </div>
  );
};

