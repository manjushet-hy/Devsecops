/**
 * KyvernoVivaCallout Component (Milestone M6)
 * Academic viva defense callout explaining the theoretical foundation of
 * Kubernetes-native Policy-as-Code (Kyverno) vs Open Policy Agent (OPA/Gatekeeper).
 */

import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  ShieldCheck,
  Server,
} from 'lucide-react';

export const KyvernoVivaCallout: React.FC = () => {
  return (
    <section
      data-testid="kyverno-viva-callout"
      aria-label="Academic Viva Defense: Why Kyverno?"
      className="rounded-2xl border border-purple-200/90 bg-gradient-to-br from-purple-50/50 via-white to-purple-50/30 p-5 sm:p-6 shadow-sm dark:border-purple-900/50 dark:from-purple-950/20 dark:via-[#111A2E] dark:to-purple-950/10 space-y-4"
    >
      <div className="flex items-center gap-2 text-purple-900 dark:text-purple-300">
        <BookOpen className="h-5 w-5 shrink-0" aria-hidden="true" />
        <h3 className="text-base font-bold">
          Academic Viva Defense: Why Kyverno for Kubernetes Policy-as-Code?
        </h3>
      </div>

      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
        A central theoretical contribution of this project is demonstrating automated runtime admission gating on Amazon EKS. Below are the key engineering rationales for choosing Kyverno over Open Policy Agent (OPA / Gatekeeper):
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
        {/* Rationale 1 */}
        <div className="rounded-xl border border-purple-100 bg-white/80 p-4 dark:border-purple-950/60 dark:bg-slate-900/60 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-purple-900 dark:text-purple-300">
            <CheckCircle2 className="h-4 w-4 text-purple-600 dark:text-purple-400 shrink-0" aria-hidden="true" />
            <span>Kubernetes-Native CRDs</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Kyverno policies are authored as standard Kubernetes Custom Resource Definitions (<code>ClusterPolicy</code>) using familiar declarative YAML. Unlike OPA Gatekeeper, developers and DevOps teams do not need to learn or debug proprietary Rego query syntax.
          </p>
        </div>

        {/* Rationale 2 */}
        <div className="rounded-xl border border-purple-100 bg-white/80 p-4 dark:border-purple-950/60 dark:bg-slate-900/60 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-purple-900 dark:text-purple-300">
            <ShieldCheck className="h-4 w-4 text-purple-600 dark:text-purple-400 shrink-0" aria-hidden="true" />
            <span>Native Cosign Signature Gating</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Kyverno natively supports Sigstore Cosign image verification via <code>imageVerification</code> rules validating keyless GitHub OIDC Fulcio certificates and Rekor transparency entries. It verifies cryptographic signatures inside the admission webhook before etcd persistence.
          </p>
        </div>

        {/* Rationale 3 */}
        <div className="rounded-xl border border-purple-100 bg-white/80 p-4 dark:border-purple-950/60 dark:bg-slate-900/60 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-purple-900 dark:text-purple-300">
            <Server className="h-4 w-4 text-purple-600 dark:text-purple-400 shrink-0" aria-hidden="true" />
            <span>Enforce vs. Audit Modes</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            In our GateRail pipeline, Kyverno runs in <code>Enforce</code> mode. Any pod attempting to execute as root (UID 0), lacking a Cosign signature, or requesting privileged execution is synchronously blocked with an HTTP 403 Forbidden admission rejection.
          </p>
        </div>
      </div>
    </section>
  );
};

