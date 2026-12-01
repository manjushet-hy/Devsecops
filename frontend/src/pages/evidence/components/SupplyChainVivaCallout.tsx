/**
 * Supply Chain Viva Callout Component
 * Academic defense rationale for SLSA Level 3 supply chain security,
 * Cosign cryptographic attestations, and immutable compliance audit archives.
 */

import React, { useState } from 'react';
import { ShieldCheck, ChevronDown, ChevronUp, Lock, FileCheck2, Cpu } from 'lucide-react';

export const SupplyChainVivaCallout: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="bg-gradient-to-r from-blue-900/10 via-indigo-900/10 to-purple-900/10 dark:from-blue-950/40 dark:via-indigo-950/40 dark:to-purple-950/40 rounded-2xl p-6 border border-blue-200/60 dark:border-blue-900/40 space-y-4">
      <button
        type="button"
        className="w-full flex items-center justify-between text-left cursor-pointer focus:outline-none"
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
      >
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-md shadow-blue-500/20">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Academic Viva Defense: Cryptographic Supply Chain Provenance (SLSA Framework)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Theoretical and architectural justification for signing build artifacts and enforcing immutable audit trails.
            </p>
          </div>
        </div>
        <div className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg">
          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </button>

      {isExpanded && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-blue-200/40 dark:border-blue-900/30 text-xs">
          {/* Card 1: Non-Repudiation */}
          <div className="p-4 bg-white/80 dark:bg-slate-900/80 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-2">
            <div className="flex items-center space-x-2 text-blue-700 dark:text-blue-400 font-bold">
              <Lock className="w-4 h-4" />
              <span>Non-Repudiation vs. Build Logs</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              Plain-text CI/CD build logs can be spoofed or modified post-hoc. Signing the container image digest with <strong>keyless Sigstore Cosign via GitHub OIDC</strong> (Fulcio short-lived certificates and Rekor logs) generates non-falsifiable proof that artifact <code>a7c92e1</code> was built strictly by the approved GitHub Actions workflow.
            </p>
          </div>

          {/* Card 2: Decoupled CI Scanning vs Admission Control */}
          <div className="p-4 bg-white/80 dark:bg-slate-900/80 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-2">
            <div className="flex items-center space-x-2 text-indigo-700 dark:text-indigo-400 font-bold">
              <Cpu className="w-4 h-4" />
              <span>Decoupled CI & Runtime Admission</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              Scanners (Trivy, Checkov) run during CI to fail fast without degrading cluster performance. The Kyverno admission controller in Amazon EKS only verifies the lightweight <strong>Cosign OIDC signature bundle</strong> at runtime, preventing resource exhaustion on the <code>kube-apiserver</code> while enforcing fail-secure deployment controls.
            </p>
          </div>

          {/* Card 3: Verifiable Audit Reports */}
          <div className="p-4 bg-white/80 dark:bg-slate-900/80 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-2">
            <div className="flex items-center space-x-2 text-purple-700 dark:text-purple-400 font-bold">
              <FileCheck2 className="w-4 h-4" />
              <span>Verifiable JSON & Rekor Provenance</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              Combining machine-readable JSON reports (<strong>Gitleaks</strong>, <strong>SonarCloud</strong>, <strong>Checkov</strong>, <strong>Trivy</strong>, <strong>Kyverno</strong>, <strong>ZAP</strong>) with tamper-evident Rekor ledger entries provides transparent audit evidence across build and runtime gates without managing long-lived signing keys.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
