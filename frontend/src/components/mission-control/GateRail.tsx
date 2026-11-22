/**
 * Gate Rail Component
 * Interactive visual representation of the six-stage DevSecOps pipeline gates:
 * - 6 sequential security gate pods: Gitleaks, SonarCloud + Checkov, Docker build + Trivy, Cosign + ECR push, Kyverno admission, ZAP scan
 * - Segmented run selection pill bar (#42 Passed down to #38 Baseline) with status dots
 * - Integrated Replay action with animation sequence
 * - Connecting progress rail with glowing packet traveling between gates
 * - Real-time gate decisions, status outcome banner, and cumulative runtime counter
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  GitBranch,
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Key,
  Code2,
  PackageCheck,
  FileSignature,
  Lock,
  Activity,
  Check,
  X,
} from 'lucide-react';
import {
  MOCK_STAGES,
  MOCK_RUNS,
  BASELINE_RUN_SECONDS,
} from '../../services/mockData';
import { formatDuration } from '../../utils/pipelineTime';
import { GateNodeStatus } from '../../types/missionControl';
import { Stage, Run } from '../../types/models';

export interface GateRailProps {
  stages?: Stage[];
  runs?: Run[];
  onRunChange?: (run: Run) => void;
  className?: string;
}

// Security tool icons per stage index
const STAGE_ICONS = [
  Key,           // 0: Gitleaks
  Code2,         // 1: SonarCloud + Checkov
  PackageCheck,  // 2: Docker build + Trivy
  FileSignature, // 3: Cosign + ECR push
  Lock,          // 4: Kyverno admission
  Activity,      // 5: ZAP scan
];

// Short category tags per stage
const STAGE_TAGS = [
  'Secrets Gate',
  'SAST & IaC',
  'Container CVE',
  'KMS Signature',
  'Admission Gate',
  'DAST Scan',
];

export const GateRail: React.FC<GateRailProps> = ({
  stages = MOCK_STAGES,
  runs = MOCK_RUNS,
  onRunChange,
  className = '',
}) => {
  const [selectedRunIndex, setSelectedRunIndex] = useState(0);
  const [nodeStatuses, setNodeStatuses] = useState<GateNodeStatus[]>(
    () => Array(stages.length).fill('passed')
  );
  const [packetPosition, setPacketPosition] = useState<number>(100);
  const [packetIsBad, setPacketIsBad] = useState<boolean>(false);
  const [fillWidth, setFillWidth] = useState<number>(100);
  const [currentRunSeconds, setCurrentRunSeconds] = useState<number>(
    BASELINE_RUN_SECONDS + stages.reduce((acc, s) => acc + s.durationSeconds, 0)
  );
  const [statusMessage, setStatusMessage] = useState<string>(runs[0]?.message || '');
  const [isReplaying, setIsReplaying] = useState<boolean>(false);

  const activeTokenRef = useRef(0);
  const selectedRun = runs[selectedRunIndex] || runs[0];

  // Replay animation sequence for a selected run
  const runSimulation = useCallback(
    async (run: Run) => {
      const token = ++activeTokenRef.current;
      setIsReplaying(true);

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Reset state for new run
      setNodeStatuses(Array(stages.length).fill('idle'));
      setPacketPosition(0);
      setPacketIsBad(false);
      setFillWidth(0);

      let accumulatedSeconds = BASELINE_RUN_SECONDS;
      setCurrentRunSeconds(accumulatedSeconds);
      setStatusMessage('Pipeline executing automated security checks...');

      // Handle baseline run with no gates (-2)
      if (run.failedStageIndex === -2) {
        setNodeStatuses(Array(stages.length).fill('skipped'));
        setStatusMessage(run.message);
        setIsReplaying(false);
        return;
      }

      // Step through each gate sequentially
      for (let i = 0; i < stages.length; i++) {
        if (activeTokenRef.current !== token) return;

        // Node starts running
        setNodeStatuses((prev) => {
          const next = [...prev];
          next[i] = 'running';
          return next;
        });

        const percent = (i / (stages.length - 1)) * 100;
        setPacketPosition(percent);

        if (!prefersReducedMotion) {
          await new Promise((r) => setTimeout(r, 650));
        }
        if (activeTokenRef.current !== token) return;

        // Check if current stage is the failure gate
        if (i === run.failedStageIndex) {
          setNodeStatuses((prev) => {
            const next = [...prev];
            next[i] = 'failed';
            for (let j = i + 1; j < stages.length; j++) {
              next[j] = 'skipped';
            }
            return next;
          });
          setPacketIsBad(true);
          setStatusMessage(run.message);
          setIsReplaying(false);
          return;
        }

        // Gate passed
        accumulatedSeconds += stages[i].durationSeconds;
        setCurrentRunSeconds(accumulatedSeconds);
        setFillWidth(percent);

        setNodeStatuses((prev) => {
          const next = [...prev];
          next[i] = 'passed';
          return next;
        });
      }

      // All gates completed
      setStatusMessage(run.message);
      setIsReplaying(false);
    },
    [stages]
  );

  const handleSelectRun = (index: number) => {
    setSelectedRunIndex(index);
    const run = runs[index];
    if (run) {
      onRunChange?.(run);
      runSimulation(run);
    }
  };

  const handleReplayClick = () => {
    if (!isReplaying && selectedRun) {
      runSimulation(selectedRun);
    }
  };

  // Synchronize state on initial run
  useEffect(() => {
    if (selectedRun) {
      if (selectedRun.failedStageIndex === -1) {
        setNodeStatuses(Array(stages.length).fill('passed'));
        setPacketPosition(100);
        setPacketIsBad(false);
        setFillWidth(100);
        setCurrentRunSeconds(
          BASELINE_RUN_SECONDS + stages.reduce((acc, s) => acc + s.durationSeconds, 0)
        );
      }
    }
  }, [selectedRun, stages]);

  return (
    <section
      aria-label="DevSecOps Gate Rail"
      className={`rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-7 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800/80 dark:bg-[#111A2E] min-w-0 overflow-hidden w-full ${className}`}
    >
      {/* 1. Header: Brand, Title, Run Selector & Replay Button */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-slate-100 pb-5 dark:border-slate-800">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-500/20 dark:bg-blue-950/60 dark:text-blue-400">
            <GitBranch className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Gate rail
              </h2>
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-blue-600/20 dark:bg-blue-950/70 dark:text-blue-300">
                6 Automated Gates
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Six automated checkpoints from commit to cluster. A failure at any gate stops the build immediately.
            </p>
          </div>
        </div>

        {/* Unified Controls: Segmented Run Pills + Replay Button */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Select pipeline run"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/90 bg-slate-50/90 p-1 dark:border-slate-800 dark:bg-slate-900/60"
          >
            {runs.map((run, idx) => {
              const isSelected = idx === selectedRunIndex;
              const isPassed = run.status === 'Passed';
              const isFailed = run.status === 'Failed';

              return (
                <button
                  key={run.id}
                  type="button"
                  data-testid={`run-chip-${run.id}`}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectRun(idx)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all duration-150 focus-visible:outline-blue-600 ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full shrink-0 ${
                      isPassed
                        ? 'bg-emerald-500 ring-2 ring-emerald-200 dark:ring-emerald-900'
                        : isFailed
                        ? 'bg-rose-500 ring-2 ring-rose-200 dark:ring-rose-900'
                        : 'bg-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span>#{run.id} {run.label}</span>
                </button>
              );
            })}
          </div>

          {/* Replay Run Action */}
          <button
            type="button"
            data-testid="replay-run-button"
            onClick={handleReplayClick}
            disabled={isReplaying}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white px-3.5 py-1.5 text-xs font-semibold shadow-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-blue-600 shrink-0"
          >
            <RotateCcw className={`h-3.5 w-3.5 ${isReplaying ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{isReplaying ? 'Replaying...' : 'Replay run'}</span>
          </button>
        </div>
      </div>

      {/* 2. Interactive Gate Rail: 6 Security Gate Pods connected by illuminated track */}
      <div className="relative mt-6 pt-2">
        {/* Continuous Connecting Progress Track Line (Desktop) */}
        <div
          className="absolute top-[28px] right-[8.33%] left-[8.33%] hidden h-1 rounded-full bg-slate-100 dark:bg-slate-800 sm:block"
          aria-hidden="true"
        >
          {/* Filled Passed Rail */}
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${fillWidth}%`,
              background: 'linear-gradient(90deg, #2563EB, #6366F1)',
            }}
          />

          {/* Glowing Animated Packet Traveling Along Rail */}
          <div
            className={`absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 ease-out ${
              packetIsBad
                ? 'bg-rose-600 shadow-[0_0_0_5px_rgba(244,63,94,0.3),0_0_16px_rgba(225,29,72,0.9)]'
                : 'bg-blue-600 shadow-[0_0_0_5px_rgba(59,130,246,0.3),0_0_16px_rgba(37,99,235,0.9)]'
            }`}
            style={{ left: `${packetPosition}%` }}
          />
        </div>

        {/* The 6 Gate Pods */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 sm:gap-2">
          {stages.map((stage, idx) => {
            const status = nodeStatuses[idx];
            const Icon = STAGE_ICONS[idx] || Key;
            const tag = STAGE_TAGS[idx] || 'Quality Gate';

            return (
              <div
                key={stage.id}
                data-testid={`gate-node-${idx}`}
                className={`relative flex flex-col justify-between rounded-xl border p-3.5 transition-all duration-300 ${
                  status === 'skipped'
                    ? 'border-slate-200/50 bg-slate-50/40 text-slate-400 opacity-40 dark:border-slate-800/40 dark:bg-slate-900/20'
                    : status === 'failed'
                    ? 'border-rose-300 bg-rose-50/70 shadow-sm animate-gate-shake dark:border-rose-900/60 dark:bg-rose-950/40'
                    : status === 'running'
                    ? 'border-blue-400 bg-blue-50/70 shadow-sm animate-gate-pulse ring-2 ring-blue-500/20 dark:border-blue-700 dark:bg-blue-950/40'
                    : 'border-slate-200/90 bg-white shadow-2xs hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700'
                }`}
              >
                {/* Top Row: Gate Index Badge & Tool Icon */}
                <div className="flex items-center justify-between gap-1.5 mb-2.5">
                  <span className="font-mono text-[10px] font-bold text-slate-400 dark:text-slate-500">
                    GATE {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div
                    className={`flex h-6 w-6 items-center justify-center rounded-lg ${
                      status === 'passed'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : status === 'failed'
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                        : status === 'running'
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                </div>

                {/* Stage Name & Tag */}
                <div className="min-w-0">
                  <div className="font-semibold text-xs text-slate-900 dark:text-slate-100 leading-snug line-clamp-2">
                    {stage.name}
                  </div>
                  <div className="mt-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    {tag}
                  </div>
                </div>

                {/* Status Indicator & Duration Tag */}
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 dark:border-slate-800/80">
                  <div className="flex items-center gap-1">
                    {status === 'passed' ? (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                        <Check className="h-3 w-3" aria-hidden="true" />
                        <span>✓</span>
                      </span>
                    ) : status === 'failed' ? (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800 dark:bg-rose-950/70 dark:text-rose-300">
                        <X className="h-3 w-3" aria-hidden="true" />
                        <span>✕</span>
                      </span>
                    ) : status === 'running' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800 dark:bg-blue-950/70 dark:text-blue-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-ping" />
                        <span>Running</span>
                      </span>
                    ) : (
                      <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                        {status === 'skipped' ? 'Skipped' : 'Pending'}
                      </span>
                    )}
                  </div>

                  <span className="font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {formatDuration(stage.durationSeconds)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Live Status Decision & Telemetry Strip */}
      <div
        role="status"
        aria-live="polite"
        className={`mt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-xl p-3.5 text-xs transition-colors border ${
          selectedRun.status === 'Passed'
            ? 'border-emerald-200/90 bg-emerald-50/70 text-emerald-950 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200'
            : selectedRun.status === 'Failed'
            ? 'border-rose-200/90 bg-rose-50/70 text-rose-950 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-200'
            : 'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200'
        }`}
      >
        <div className="flex items-center gap-2">
          {selectedRun.status === 'Passed' ? (
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          ) : selectedRun.status === 'Failed' ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
          ) : (
            <Clock className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
          )}
          <span data-testid="gate-status-message" className="font-semibold">
            {statusMessage}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0 text-slate-600 dark:text-slate-400">
          <span>Run time</span>
          <strong
            data-testid="gate-runtime-counter"
            className="font-mono font-bold text-slate-900 dark:text-white tabular-nums bg-white/90 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 shadow-2xs"
          >
            {formatDuration(currentRunSeconds)}
          </strong>
        </div>
      </div>
    </section>
  );
};
