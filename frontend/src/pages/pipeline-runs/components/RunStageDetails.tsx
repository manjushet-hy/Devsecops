/**
 * Run Stage Details Component
 * Expandable breakdown displaying the 6-stage execution pipeline for a run:
 * - Status per stage: Passed, Failed, Skipped (Aborted fail-secure), or Bypassed
 * - Stage duration and tool category
 * - "Why it Failed & How to Avoid it Next Time" remediation advice card
 * - Image signing and provenance metadata for passed runs
 */

import React, { useMemo } from 'react';
import {
  CheckCircle2,
  XCircle,
  MinusCircle,
  AlertTriangle,
  Clock,
  ShieldAlert,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { Run, Stage } from '../../../types/models';
import { MOCK_STAGES } from '../../../services/mockData';
import { RUN_REMEDIATION_ADVICE } from '../content/runRemediationAdvice';
import { EvaluatedStage, StageExecutionStatus } from '../types';

export interface RunStageDetailsProps {
  run: Run;
  stages?: Stage[];
  className?: string;
}

export const RunStageDetails: React.FC<RunStageDetailsProps> = ({
  run,
  stages = MOCK_STAGES,
  className = '',
}) => {
  // Evaluate the status of each of the 6 stages for this specific run
  const evaluatedStages: EvaluatedStage[] = useMemo(() => {
    return stages.map((stage, idx) => {
      let status: StageExecutionStatus = 'passed';
      let isFailingStage = false;
      let statusText = 'Passed';
      let durationText = `${stage.durationSeconds}s`;

      if (run.failedStageIndex === -2) {
        // Baseline run #38 with no security gates
        status = 'bypassed';
        statusText = 'Bypassed';
        durationText = '0s';
      } else if (run.failedStageIndex === -1) {
        // Run #42: All gates passed
        status = 'passed';
        statusText = 'Passed';
        durationText = `${stage.durationSeconds}s`;
      } else if (idx === run.failedStageIndex) {
        // This is the stage that failed and stopped the pipeline
        status = 'failed';
        isFailingStage = true;
        statusText = 'Failed';
        durationText = `${stage.durationSeconds}s`;
      } else if (idx < run.failedStageIndex) {
        // Passed before failure
        status = 'passed';
        statusText = 'Passed';
        durationText = `${stage.durationSeconds}s`;
      } else {
        // Aborted fail-secure after earlier failure
        status = 'skipped';
        statusText = 'Aborted';
        durationText = '0s (Aborted)';
      }

      return {
        stage,
        status,
        statusText,
        durationText,
        isFailingStage,
      };
    });
  }, [run, stages]);

  const advice = RUN_REMEDIATION_ADVICE[run.id];

  return (
    <div
      data-testid={`run-stage-details-${run.id}`}
      className={`space-y-5 rounded-xl border border-slate-200/90 bg-slate-50/50 p-4 sm:p-5 dark:border-slate-800/80 dark:bg-slate-900/40 ${className}`}
    >
      {/* Stage Rail Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-3 dark:border-slate-800/70">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-slate-600 dark:text-slate-400" aria-hidden="true" />
          <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Stage Execution Rail & Gate Decisions
          </h3>
        </div>
        <span className="text-xs font-mono text-slate-600 dark:text-slate-400">
          Run #{run.id} · Total Duration: <strong className="text-slate-900 dark:text-slate-100">{run.duration}</strong>
        </span>
      </div>

      {/* 6-Stage Timeline Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        {evaluatedStages.map((item, index) => {
          const { stage, status, durationText } = item;

          let badgeBorder = 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900';
          let statusColor = 'text-slate-600 dark:text-slate-400';
          let Icon = MinusCircle;

          if (status === 'passed') {
            badgeBorder = 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/20';
            statusColor = 'text-emerald-700 dark:text-emerald-400 font-medium';
            Icon = CheckCircle2;
          } else if (status === 'failed') {
            badgeBorder = 'border-red-300 bg-red-50/80 dark:border-red-800 dark:bg-red-950/40 shadow-xs ring-1 ring-red-400/30';
            statusColor = 'text-red-700 dark:text-red-400 font-bold';
            Icon = XCircle;
          } else if (status === 'skipped') {
            badgeBorder = 'border-dashed border-slate-300 bg-slate-100/70 dark:border-slate-700 dark:bg-slate-900/50';
            statusColor = 'text-slate-600 dark:text-slate-300';
            Icon = MinusCircle;
          } else if (status === 'bypassed') {
            badgeBorder = 'border-amber-200 bg-amber-50/40 dark:border-amber-900/30 dark:bg-amber-950/20';
            statusColor = 'text-amber-700 dark:text-amber-400 font-medium';
            Icon = AlertTriangle;
          }

          return (
            <div
              key={stage.id}
              className={`flex flex-col justify-between rounded-xl border p-3 transition-shadow ${badgeBorder}`}
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    Gate {index + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <Icon className={`h-3.5 w-3.5 ${statusColor}`} aria-hidden="true" />
                    <span className={`text-[11px] capitalize ${statusColor}`}>{item.statusText}</span>
                  </div>
                </div>

                <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate" title={stage.name}>
                  {stage.name}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate" title={stage.tool}>
                  {stage.tool}
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between text-[11px]">
                <span className="text-slate-600 dark:text-slate-400">Duration</span>
                <span className="font-mono font-medium text-slate-700 dark:text-slate-300">{durationText}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Failure Remediation Advice Box (For failed runs) */}
      {run.status === 'Failed' && advice && (
        <div
          data-testid="failure-remediation-box"
          className="rounded-xl border border-red-200 bg-white p-4 sm:p-5 shadow-xs dark:border-red-900/60 dark:bg-slate-900/90"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </div>

            <div className="space-y-3 min-w-0 flex-1">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-red-800 dark:bg-red-950/80 dark:text-red-300">
                    Halted at Gate {run.failedStageIndex + 1}: {advice.stageName}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Tool: {advice.tool} ({advice.category})
                  </span>
                </div>
                <h4 className="mt-1 text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                  {advice.rootCause}
                </h4>
              </div>

              {/* Gate Rule & Security Impact */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                  <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Enforced Gate Rule:
                  </span>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{advice.gateRule}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
                  <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Security Impact (Fail-Secure):
                  </span>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{advice.securityImpact}</p>
                </div>
              </div>

              {/* Actionable Fix Checklist */}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-1.5">
                  How to Avoid This Failure Next Time:
                </span>
                <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  {advice.howToAvoid.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="leading-normal">{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Viva Insight */}
              <div className="rounded-lg border-l-4 border-blue-500 bg-blue-50/60 p-3 text-xs text-slate-700 dark:bg-blue-950/30 dark:text-slate-300">
                <strong className="text-blue-800 dark:text-blue-300 font-semibold block mb-0.5">
                  Viva Defense Insight:
                </strong>
                {advice.vivaInsight}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Assurance Card (For passed run #42) */}
      {run.id === 42 && (
        <div
          data-testid="success-assurance-box"
          className="rounded-xl border border-emerald-200 bg-white p-4 sm:p-5 shadow-xs dark:border-emerald-900/60 dark:bg-slate-900/90"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>

            <div className="space-y-2 min-w-0 flex-1">
              <div>
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
                  Full Pipeline Hardened Release
                </span>
                <h4 className="mt-1 text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                  Cryptographically Signed & Admitted to Amazon EKS
                </h4>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                All 6 automated gates passed with zero blocker defects. The OCI container image was signed with keyless Sigstore Cosign via GitHub OIDC before push to Amazon ECR. At admission time, the in-cluster Kyverno admission controller verified the cryptographic signature and confirmed non-root privileges.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-mono text-slate-700 dark:text-slate-300">
                <span className="inline-flex items-center gap-1 rounded bg-slate-100 dark:bg-slate-800 px-2 py-1">
                  <Check className="h-3 w-3 text-emerald-700 dark:text-emerald-400" /> Cosign Signature: Keyless GitHub OIDC
                </span>
                <span className="inline-flex items-center gap-1 rounded bg-slate-100 dark:bg-slate-800 px-2 py-1">
                  <Check className="h-3 w-3 text-emerald-700 dark:text-emerald-400" /> Kyverno Status: ADMITTED
                </span>
                <span className="inline-flex items-center gap-1 rounded bg-slate-100 dark:bg-slate-800 px-2 py-1">
                  <Check className="h-3 w-3 text-emerald-700 dark:text-emerald-400" /> ZAP DAST: 0 High Alerts
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Baseline Warning Card (For baseline run #38) */}
      {run.id === 38 && (
        <div
          data-testid="baseline-warning-box"
          className="rounded-xl border border-amber-200 bg-white p-4 sm:p-5 shadow-xs dark:border-amber-900/60 dark:bg-slate-900/90"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>

            <div className="space-y-1.5 min-w-0 flex-1">
              <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800 dark:bg-amber-950/80 dark:text-amber-300">
                Unprotected Baseline Execution
              </span>
              <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                Zero Security Gates Enforced (Control Group)
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                This execution served as the unmitigated baseline run. Code was deployed directly to the cluster in 32 seconds without secret scanning, container vulnerability scanning, image signing, or admission control. 12 critical CVEs and 4 hardcoded secrets entered the environment unchecked.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

