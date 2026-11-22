/**
 * Gate Rail Component
 * Interactive visual representation of the six-stage DevSecOps pipeline gates:
 * - 6 sequential nodes: Gitleaks, SonarCloud + Checkov, Docker build + Trivy, Cosign + ECR, Kyverno, ZAP
 * - Glowing packet travelling along the track
 * - Run selection chips (#42 Passed down to #38 Baseline)
 * - Animated "Replay run" sequence illustrating gate decisions, failures, and live cumulative run time
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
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
      setStatusMessage('Pipeline executing...');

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

        // Step duration (skip or reduce if user prefers reduced motion)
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

  // Initial load simulation or setup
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
      className={`glass-card p-5 sm:p-6 min-w-0 overflow-hidden w-full ${className}`}
    >
      {/* Top Header: Title, Description, Run Chips & Replay Button */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-[var(--tx)] sm:text-lg">
            Gate rail
          </h2>
          <p className="mt-0.5 text-xs text-[var(--mu)] sm:text-sm">
            Six automated checkpoints from commit to cluster. A failure at any gate stops the build immediately.
          </p>
        </div>

        {/* Run Selector Chips & Replay Button */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Select pipeline run"
            className="flex flex-wrap gap-1.5"
          >
            {runs.map((run, idx) => {
              const isSelected = idx === selectedRunIndex;
              return (
                <button
                  key={run.id}
                  type="button"
                  data-testid={`run-chip-${run.id}`}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectRun(idx)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-150 focus-visible:outline-blue-600 ${
                    isSelected
                      ? 'border-[var(--tx)] bg-[var(--tx)] text-[var(--bg)] shadow-xs'
                      : 'border-[var(--bd)] bg-[var(--cd)] text-[var(--tx)] hover:border-blue-500'
                  }`}
                >
                  #{run.id} {run.label}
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
            className="btn-gradient rounded-full px-3.5 py-1.5 text-xs font-semibold shadow-xs disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isReplaying ? 'Replaying...' : 'Replay run'}
          </button>
        </div>
      </div>

      {/* Rail Grid & Connecting Track Line */}
      <div className="relative mt-4">
        {/* Horizontal Track Line (Desktop) */}
        <div
          className="absolute top-[22px] right-[8.33%] left-[8.33%] hidden h-1 rounded-full bg-[var(--bd)] sm:block"
          aria-hidden="true"
        >
          {/* Filled Passed Line */}
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${fillWidth}%`,
              background: 'linear-gradient(90deg, var(--br), var(--br2))',
            }}
          />

          {/* Glowing Animated Packet */}
          <div
            className={`absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 ease-out ${
              packetIsBad
                ? 'bg-red-600 shadow-[0_0_0_6px_var(--nob),0_0_18px_var(--no)]'
                : 'bg-[var(--br)] shadow-[0_0_0_6px_var(--g1),0_0_18px_var(--br)]'
            }`}
            style={{ left: `${packetPosition}%` }}
          />
        </div>

        {/* Stage Nodes */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-6 sm:gap-1">
          {stages.map((stage, idx) => {
            const status = nodeStatuses[idx];

            return (
              <div
                key={stage.id}
                data-testid={`gate-node-${idx}`}
                className={`flex items-center gap-3 sm:flex-col sm:text-center transition-opacity duration-300 ${
                  status === 'skipped' ? 'opacity-40' : 'opacity-100'
                }`}
              >
                {/* Node Circle Indicator */}
                <div
                  className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 font-bold text-xs transition-all duration-300 sm:mx-auto sm:mb-2 ${
                    status === 'running'
                      ? 'animate-gate-pulse border-[var(--br)] bg-[var(--bg)] text-[var(--br)]'
                      : status === 'passed'
                      ? 'border-transparent text-white shadow-xs'
                      : status === 'failed'
                      ? 'animate-gate-shake border-[var(--no)] bg-[var(--nob)] text-[var(--no)]'
                      : 'border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)]'
                  }`}
                  style={
                    status === 'passed'
                      ? { background: 'linear-gradient(135deg, var(--br), var(--br2))' }
                      : undefined
                  }
                >
                  {status === 'passed' ? (
                    <span aria-label="Passed">✓</span>
                  ) : status === 'failed' ? (
                    <span aria-label="Failed">✕</span>
                  ) : (
                    <span>{idx + 1}</span>
                  )}
                </div>

                {/* Node Label & Duration */}
                <div className="min-w-0">
                  <div className="text-xs font-semibold leading-tight text-[var(--tx)] truncate sm:px-1">
                    {stage.name}
                  </div>
                  <div className="font-mono mt-0.5 text-[11px] text-[var(--mu)]">
                    {formatDuration(stage.durationSeconds)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Status and Timing Bar */}
      <div
        role="status"
        aria-live="polite"
        className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--bd)] bg-[var(--bg)] p-3 text-xs text-[var(--tx)]"
      >
        <span data-testid="gate-status-message" className="font-medium">
          {statusMessage}
        </span>
        <span className="text-[var(--mu)]">
          Run time{' '}
          <strong
            data-testid="gate-runtime-counter"
            className="font-mono font-bold text-[var(--tx)] tabular-nums"
          >
            {formatDuration(currentRunSeconds)}
          </strong>
        </span>
      </div>
    </section>
  );
};
