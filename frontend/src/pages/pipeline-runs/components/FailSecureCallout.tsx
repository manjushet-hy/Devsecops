/**
 * Fail-Secure Architecture Callout Component
 * Academic viva explanation of the fail-secure gate ordering principle:
 * - Why fast checks run first (Gitleaks 12s, SonarCloud 65s) before expensive builds
 * - How automated gates save CI/CD runner compute time while guaranteeing zero-trust admission
 */

import React from 'react';
import { ShieldCheck, Zap, GitPullRequest, DollarSign } from 'lucide-react';

export const FailSecureCallout: React.FC = () => {
  return (
    <section
      aria-label="Fail-Secure Architecture Rationale"
      className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-50/70 via-indigo-50/40 to-white p-5 sm:p-6 shadow-sm dark:border-blue-900/40 dark:from-blue-950/30 dark:via-indigo-950/20 dark:bg-[#111A2E]"
    >
      <div className="flex items-start gap-3 sm:gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm dark:bg-blue-500">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </div>

        <div className="space-y-3 min-w-0 flex-1">
          <div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Viva Defense Concept
            </span>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              The Fail-Secure Pipeline Gate Principle
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              In a zero-trust CI/CD architecture, security gates are sequenced by cost, speed, and defense layer.
              When a gate detects a policy violation, the pipeline terminates immediately with an explicit non-zero exit code (<strong>fail-secure</strong>).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="rounded-xl border border-blue-100 bg-white/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/60 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                <Zap className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>Fail-Fast Efficiency</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-normal">
                Gitleaks (12s) and SonarCloud (65s) abort invalid commits in under 2 minutes, preventing wasted time on heavy Docker builds (100s) and ZAP scans (190s).
              </p>
            </div>

            <div className="rounded-xl border border-blue-100 bg-white/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/60 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                <DollarSign className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Runner Minute Savings</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-normal">
                Run #39 aborted after 12s, saving 6m 53s of runner compute time. Run #41 aborted at 2m 57s, saving 4m 08s of staging deployment and ZAP scanning costs.
              </p>
            </div>

            <div className="rounded-xl border border-blue-100 bg-white/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/60 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                <GitPullRequest className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <span>Supply Chain Integrity</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-normal">
                Cosign only signs images that pass all vulnerability gates. Kyverno at admission time rejects any container lacking a valid cryptographic signature.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

