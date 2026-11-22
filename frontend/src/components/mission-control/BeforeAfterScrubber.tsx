/**
 * Before/After Scrubber Component
 * Interactive slider morphing five core security metrics live between
 * the vulnerable baseline state and the fully governed pipeline state.
 *
 * Features:
 * - Dynamic derived headline: "{eliminated} of 55 tracked issues eliminated"
 * - Live morphing metric values and gradient bar widths
 * - Initial smooth gliding animation from Before to After
 * - Accessible range input with label, text summary, and hidden data table
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  TRACKED_METRICS,
  GATE_STAGES,
  formatDuration,
} from '../../data/missionControlData';
import { TrackedMetric } from '../../types/models';

export interface BeforeAfterScrubberProps {
  metrics?: TrackedMetric[];
  addedTimeFormatted?: string;
  initialProgress?: number; // 0 (Before) to 1 (After)
  className?: string;
  onProgressChange?: (progress: number, eliminated: number, total: number) => void;
}

export const BeforeAfterScrubber: React.FC<BeforeAfterScrubberProps> = ({
  metrics = TRACKED_METRICS,
  addedTimeFormatted,
  initialProgress = 0,
  className = '',
  onProgressChange,
}) => {
  const [progress, setProgress] = useState<number>(initialProgress);
  const animationFrameRef = useRef<number | null>(null);

  // Total baseline issues
  const totalBefore = useMemo(
    () => metrics.reduce((sum, m) => sum + m.before, 0),
    [metrics]
  );

  // Added pipeline gate execution time (+6m 33s)
  const totalGateTime = useMemo(
    () => GATE_STAGES.reduce((sum, s) => sum + s.durationSeconds, 0),
    []
  );

  const formattedGateTime = addedTimeFormatted || `+${formatDuration(totalGateTime)}`;

  // Current interpolated values for all metrics
  const currentMetrics = useMemo(() => {
    return metrics.map((metric) => {
      const interpolated = metric.before + (metric.after - metric.before) * progress;
      const rounded = Math.round(interpolated);
      const barPercent = Math.max((rounded / metric.before) * 100, 1.5);
      return {
        ...metric,
        currentValue: rounded,
        barPercent,
      };
    });
  }, [metrics, progress]);

  // Derived count of eliminated issues
  const currentTotalRemaining = useMemo(
    () => currentMetrics.reduce((sum, m) => sum + m.currentValue, 0),
    [currentMetrics]
  );

  const eliminatedCount = totalBefore - currentTotalRemaining;

  // Notify parent of progress & derived values if callback provided
  useEffect(() => {
    onProgressChange?.(progress, eliminatedCount, totalBefore);
  }, [progress, eliminatedCount, totalBefore, onProgressChange]);

  // Initial glide animation from 0% to 100% on initial load
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setProgress(1);
      return;
    }

    const duration = 1500;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const t = Math.min(elapsed / duration, 1);
      // Cubic ease-out curve
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased);

      if (t < 1) {
        animationFrameRef.current = requestAnimationFrame(animate);
      }
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value) / 100;
    setProgress(val);
  };

  return (
    <div className={`space-y-6 min-w-0 overflow-hidden w-full ${className}`}>
      {/* Signature Tight-Tracked Headline */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--tx)] sm:text-5xl lg:text-[52px] leading-tight">
          <em
            data-testid="scrubber-headline"
            className="not-italic font-extrabold tabular-nums"
            style={{
              background: 'linear-gradient(120deg, var(--br), var(--br2))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {eliminatedCount} of {totalBefore}
          </em>{' '}
          tracked issues eliminated
        </h1>
        <p className="mt-2 text-sm text-[var(--mu)] sm:text-base max-w-2xl leading-relaxed">
          The same application, run with no controls and then through the full pipeline.
          Drag the slider to compare, or replay a run to watch each gate decide.
        </p>
      </div>

      {/* Before and After Card Container */}
      <section aria-label="Before and after comparison" className="glass-card p-5 sm:p-6 min-w-0 overflow-hidden w-full">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold tracking-tight text-[var(--tx)] sm:text-lg">
            Before and after
          </h2>

          <span
            data-testid="gate-time-pill"
            className="rounded-full border border-[var(--bd)] bg-[var(--cd)] px-3 py-1 text-xs font-semibold text-[var(--mu)]"
          >
            Gates add {formattedGateTime.startsWith('+') ? formattedGateTime : `+${formattedGateTime}`} to each run
          </span>
        </div>

        {/* Interactive Slider Bar */}
        <div className="my-3 flex items-center gap-3.5 text-xs font-semibold text-[var(--mu)]">
          <span className="w-12 text-left">Before</span>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={Math.round(progress * 100)}
            onChange={handleSliderChange}
            aria-label="Compare baseline before versus pipeline after"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            aria-valuetext={`${eliminatedCount} of ${totalBefore} issues eliminated`}
            className="h-7 flex-1 cursor-pointer accent-blue-600 dark:accent-blue-400"
          />
          <span className="w-12 text-right">After</span>
        </div>

        {/* Five Tracked Metric Rows */}
        <div className="mt-4 space-y-3.5">
          {currentMetrics.map((metric) => (
            <div
              key={metric.id}
              data-testid={`metric-row-${metric.id}`}
              className="grid grid-cols-[minmax(120px,190px)_1fr_84px] items-center gap-2 sm:gap-4 text-xs"
            >
              {/* Metric Label and Tool Provenance */}
              <div className="truncate">
                <span className="block font-semibold text-[var(--tx)] truncate">
                  {metric.label}
                </span>
                <small className="font-mono text-[11px] text-[var(--mu)]">
                  {metric.tool}
                </small>
              </div>

              {/* Morphing Gradient Bar */}
              <div
                className="h-3 w-full overflow-hidden rounded-full bg-[var(--bd)]"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full transition-all duration-150 ease-out"
                  style={{
                    width: `${metric.barPercent}%`,
                    background: 'linear-gradient(90deg, var(--bef), var(--br))',
                  }}
                />
              </div>

              {/* Interpolated Figure & Original Was Label */}
              <div className="text-right tabular-nums">
                <span className="font-mono text-lg sm:text-xl font-extrabold text-[var(--tx)]">
                  {metric.currentValue}
                </span>
                <s className="font-mono ml-1.5 text-[11px] text-[var(--mu)] font-normal">
                  was {metric.before}
                </s>
              </div>
            </div>
          ))}
        </div>

        {/* Visually Hidden Accessible Table for Screen Readers */}
        <table className="sr-only">
          <caption>Security metrics comparison before and after DevSecOps pipeline controls</caption>
          <thead>
            <tr>
              <th scope="col">Security Gate Metric</th>
              <th scope="col">Scanning Tool</th>
              <th scope="col">Baseline (Before)</th>
              <th scope="col">Remediated (After)</th>
              <th scope="col">Current Slider Value</th>
            </tr>
          </thead>
          <tbody>
            {currentMetrics.map((m) => (
              <tr key={m.id}>
                <th scope="row">{m.label}</th>
                <td>{m.tool}</td>
                <td>{m.before}</td>
                <td>{m.after}</td>
                <td>{m.currentValue}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};
