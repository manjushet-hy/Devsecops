/**
 * Before/After Scrubber Component
 * Interactive slider morphing five core security metrics live between
 * the vulnerable baseline state and the fully governed pipeline state.
 *
 * Features:
 * - Unified executive showcase card
 * - Dynamic derived headline: "{eliminated} of 55 tracked issues eliminated"
 * - Quick-jump preset buttons (Baseline Before vs Hardened After)
 * - Live morphing metric values, reduction badges, and gradient bar meters
 * - Initial smooth gliding animation from Before to After
 * - Accessible range input with label, text summary, and hidden data table
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Clock,
  Sparkles,
  ShieldCheck,
  Flame,
  Key,
  Cpu,
  Lock,
  Activity,
  CheckCircle2,
} from 'lucide-react';
import {
  MOCK_TRACKED_METRICS as TRACKED_METRICS,
  MOCK_STAGES as GATE_STAGES,
} from '../../services/mockData';
import { formatDuration } from '../../utils/pipelineTime';
import { TrackedMetric } from '../../types/models';

export interface BeforeAfterScrubberProps {
  metrics?: TrackedMetric[];
  addedTimeFormatted?: string;
  initialProgress?: number; // 0 (Before) to 1 (After)
  className?: string;
  onProgressChange?: (progress: number, eliminated: number, total: number) => void;
}

// Tool badges and icons mapped to metric IDs
const METRIC_META: Record<string, { icon: React.ElementType; color: string; bg: string; badge: string }> = {
  cves: {
    icon: Flame,
    color: 'text-rose-600 dark:text-rose-400',
    bg: 'bg-rose-50 dark:bg-rose-950/50',
    badge: 'border-rose-200 text-rose-700 bg-rose-50/70 dark:border-rose-900/60 dark:text-rose-300 dark:bg-rose-950/40',
  },
  secrets: {
    icon: Key,
    color: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-950/50',
    badge: 'border-amber-200 text-amber-700 bg-amber-50/70 dark:border-amber-900/60 dark:text-amber-300 dark:bg-amber-950/40',
  },
  misconfigs: {
    icon: Cpu,
    color: 'text-indigo-600 dark:text-indigo-400',
    bg: 'bg-indigo-50 dark:bg-indigo-950/50',
    badge: 'border-indigo-200 text-indigo-700 bg-indigo-50/70 dark:border-indigo-900/60 dark:text-indigo-300 dark:bg-indigo-950/40',
  },
  zap: {
    icon: Activity,
    color: 'text-cyan-600 dark:text-cyan-400',
    bg: 'bg-cyan-50 dark:bg-cyan-950/50',
    badge: 'border-cyan-200 text-cyan-700 bg-cyan-50/70 dark:border-cyan-900/60 dark:text-cyan-300 dark:bg-cyan-950/40',
  },
  unsigned: {
    icon: Lock,
    color: 'text-purple-600 dark:text-purple-400',
    bg: 'bg-purple-50 dark:bg-purple-950/50',
    badge: 'border-purple-200 text-purple-700 bg-purple-50/70 dark:border-purple-900/60 dark:text-purple-300 dark:bg-purple-950/40',
  },
};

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
      const barPercent = Math.max((rounded / metric.before) * 100, 2);
      const eliminated = metric.before - rounded;
      const percentEliminated = Math.round((eliminated / metric.before) * 100);

      return {
        ...metric,
        currentValue: rounded,
        barPercent,
        eliminated,
        percentEliminated,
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
    <section
      aria-label="Before and after comparison"
      className={`rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-7 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800/80 dark:bg-[#111A2E] min-w-0 overflow-hidden w-full ${className}`}
    >
      {/* 1. Header: Section title, Dynamic Headline, Overhead Pill & Preset Toggles */}
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 dark:border-slate-800 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 ring-1 ring-blue-600/20 dark:bg-blue-950/70 dark:text-blue-300 uppercase tracking-wider">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Before and after
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500">•</span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Comparative Impact
            </span>
          </div>

          <h2 className="mt-2 text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 leading-tight">
            <em
              data-testid="scrubber-headline"
              className="not-italic font-extrabold font-mono text-blue-600 dark:text-blue-400 tabular-nums"
            >
              {eliminatedCount} of {totalBefore}
            </em>{' '}
            tracked issues eliminated
          </h2>

          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
            The same application, run with no controls and then through the full pipeline. Drag the
            slider to compare, or replay a run to watch each gate decide.
          </p>
        </div>

        {/* Right Actions: Gate Time Pill & Quick Preset Buttons */}
        <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-2.5 shrink-0">
          <span
            data-testid="gate-time-pill"
            className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 px-3.5 py-1 text-xs font-semibold text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-300"
          >
            <Clock className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>Gates add {formattedGateTime.startsWith('+') ? formattedGateTime : `+${formattedGateTime}`} to each run</span>
          </span>

          {/* Quick Presets */}
          <div className="inline-flex rounded-xl border border-slate-200/90 bg-slate-50/90 p-1 dark:border-slate-800 dark:bg-slate-900/60 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setProgress(0)}
              className={`rounded-lg px-2.5 py-1 transition-all ${
                progress === 0
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Before (Baseline)
            </button>
            <button
              type="button"
              onClick={() => setProgress(1)}
              className={`rounded-lg px-2.5 py-1 transition-all ${
                progress === 1
                  ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              After (Governed)
            </button>
          </div>
        </div>
      </div>

      {/* 2. Interactive Scrubber Bar with State Indicator */}
      <div className="my-6 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800/80 dark:bg-slate-900/40">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
            <span>Before (Vulnerable Baseline)</span>
          </span>

          <span className="font-mono text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/70 px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-900/60">
            {Math.round(progress * 100)}% Governed · {eliminatedCount} Fixed
          </span>

          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            <span>After (Policy-as-Code Enforced)</span>
          </span>
        </div>

        {/* Range Slider Track */}
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-slate-600 dark:text-slate-400">0%</span>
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
            className="h-2.5 flex-1 cursor-pointer appearance-none rounded-full bg-slate-200 accent-blue-600 dark:bg-slate-700 dark:accent-blue-400 transition-all"
          />
          <span className="font-mono text-xs text-slate-600 dark:text-slate-400">100%</span>
        </div>
      </div>

      {/* 3. Five Tracked Metric Comparison Cards */}
      <div className="space-y-3">
        {currentMetrics.map((metric) => {
          const meta = METRIC_META[metric.id] || {
            icon: ShieldCheck,
            color: 'text-blue-600',
            bg: 'bg-blue-50',
            badge: 'border-blue-200 text-blue-700 bg-blue-50',
          };
          const Icon = meta.icon;

          return (
            <div
              key={metric.id}
              data-testid={`metric-row-${metric.id}`}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 transition-all hover:bg-slate-50 hover:border-slate-200 dark:border-slate-800/80 dark:bg-slate-900/30 dark:hover:bg-slate-800/40"
            >
              {/* Metric Title & Tool Provenance */}
              <div className="flex items-center gap-3 min-w-[200px]">
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.bg} ${meta.color}`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <span className="block font-semibold text-xs text-slate-900 dark:text-slate-100 truncate">
                    {metric.label}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {metric.tool}
                  </span>
                </div>
              </div>

              {/* Progress Reduction Meter */}
              <div className="flex-1 min-w-0 px-1 sm:px-4">
                <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                  <span>Reduction</span>
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                    {metric.percentEliminated}% eliminated
                  </span>
                </div>
                <div
                  className="h-2 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-slate-800"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full transition-all duration-150 ease-out"
                    style={{
                      width: `${metric.barPercent}%`,
                      background: 'linear-gradient(90deg, #EA580C, #2563EB)',
                    }}
                  />
                </div>
              </div>

              {/* Current Value & Baseline Delta */}
              <div className="flex items-center justify-between sm:justify-end gap-3 text-right shrink-0 min-w-[140px]">
                <div className="tabular-nums">
                  <span className="font-mono text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                    {metric.currentValue}
                  </span>
                  <span className="font-mono ml-1.5 text-xs text-slate-600 dark:text-slate-400 font-medium">
                    was {metric.before}
                  </span>
                </div>

                {metric.currentValue === 0 ? (
                  <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    <span>0 Left</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                    {metric.currentValue} Left
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. Visually Hidden Accessible Table for Screen Readers */}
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
  );
};
