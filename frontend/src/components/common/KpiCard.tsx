/**
 * KPI Metric Card Component
 * Commercial admin-template gradient card adhering to DESIGN_BRIEF_v2.md:
 * - Gradient background with soft translucent decorative circles
 * - Translucent rounded icon tile top right
 * - Label (small, white) with (?) definition tooltip
 * - Large bold figure (~36px, tabular figures) with count-up animation
 * - Change line with arrow and "vs baseline run #38"
 * - Tool provenance badge
 * - Hover lift 2px and gentle sheen
 */

import React, { useState, useEffect } from 'react';
import {
  HelpCircle,
  ArrowDownRight,
  ArrowUpRight,
  ShieldCheck,
  Flame,
  Key,
  FileCode2,
  Clock,
  type LucideIcon,
} from 'lucide-react';

export type KpiGradientVariant = 'blue' | 'emerald' | 'cyan' | 'orange-red' | 'amber';

export interface KpiCardProps {
  label: string;
  figure: string | number;
  previousFigure?: string | number;
  tool: string;
  definition: string;
  gradient?: KpiGradientVariant;
  changeDirection?: 'down' | 'up' | 'neutral';
  changeText?: string;
  icon?: LucideIcon;
  outcome?: string;
  className?: string;
}

const GRADIENT_CLASSES: Record<KpiGradientVariant, string> = {
  blue: 'from-blue-600 via-blue-700 to-indigo-800 text-white shadow-blue-500/20',
  emerald: 'from-emerald-700 via-teal-800 to-emerald-900 text-white shadow-emerald-500/20',
  cyan: 'from-sky-700 via-cyan-800 to-blue-900 text-white shadow-sky-500/20',
  'orange-red': 'from-rose-700 via-red-800 to-rose-950 text-white shadow-rose-500/20',
  amber: 'from-amber-700 via-orange-800 to-amber-900 text-white shadow-amber-500/20',
};

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  figure,
  previousFigure,
  tool,
  definition,
  gradient = 'blue',
  changeDirection = 'down',
  changeText,
  icon: IconComponent,
  outcome,
  className = '',
}) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [displayValue, setDisplayValue] = useState<number | string>(() => {
    return typeof figure === 'number' ? 0 : figure;
  });

  // Animated count-up for numeric figures on load
  useEffect(() => {
    if (typeof figure !== 'number') {
      setDisplayValue(figure);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setDisplayValue(figure);
      return;
    }

    const duration = 650;
    const startTime = performance.now();
    const startVal = 0;
    const endVal = figure;

    let frameId: number;
    const animate = (time: number) => {
      const elapsed = time - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + (endVal - startVal) * ease);
      setDisplayValue(current);

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      } else {
        setDisplayValue(endVal);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [figure]);

  // Default icons mapped to tools if not explicitly passed
  const FallbackIcon = () => {
    if (IconComponent) return <IconComponent className="h-5 w-5" />;
    if (tool.toLowerCase().includes('trivy')) return <Flame className="h-5 w-5" />;
    if (tool.toLowerCase().includes('gitleaks')) return <Key className="h-5 w-5" />;
    if (tool.toLowerCase().includes('checkov')) return <FileCode2 className="h-5 w-5" />;
    if (tool.toLowerCase().includes('time') || label.toLowerCase().includes('time')) return <Clock className="h-5 w-5" />;
    return <ShieldCheck className="h-5 w-5" />;
  };

  const gradientClass = GRADIENT_CLASSES[gradient];

  // Derive change label if not provided
  const deltaText = changeText || (previousFigure !== undefined ? `from ${previousFigure} vs baseline #38` : 'vs baseline #38');

  return (
    <article
      data-testid="kpi-card"
      className={`group relative rounded-2xl bg-gradient-to-br p-4 sm:p-5 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${gradientClass} ${className}`}
    >
      {/* Translucent decorative background circles - clipped cleanly in inner container */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl" aria-hidden="true">
        <div className="absolute -right-6 -bottom-6 h-32 w-32 rounded-full bg-white/10 blur-xl transition-transform group-hover:scale-110" />
        <div className="absolute -right-2 -bottom-2 h-20 w-20 rounded-full bg-white/5" />
      </div>

      {/* Top Header: Label, definition tooltip, and Translucent Icon Tile */}
      <div className="relative z-10 flex items-start justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] sm:text-xs font-bold tracking-wider uppercase text-white/95 leading-tight">
              {label}
            </span>
            <div className="relative inline-flex items-center">
              <button
                type="button"
                onClick={() => setShowTooltip((prev) => !prev)}
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                onFocus={() => setShowTooltip(true)}
                onBlur={() => setShowTooltip(false)}
                className="rounded p-0.5 text-white/70 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 transition-colors"
                aria-label={`Definition for ${label}`}
                title={`${label}: ${definition} (Scanner: ${tool})`}
              >
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              {/* Definition Tooltip: Floats ABOVE the card so it NEVER covers numbers or content */}
              {showTooltip && (
                <div
                  role="tooltip"
                  className="absolute bottom-full left-0 z-50 mb-2 w-64 rounded-xl border border-slate-700/90 bg-slate-900/95 p-3 text-xs text-slate-100 shadow-2xl backdrop-blur-md animate-card-up"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 mb-1.5">
                    <span className="font-bold text-blue-400">{label}</span>
                    <span className="text-[10px] font-mono text-slate-400">{tool}</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{definition}</p>
                  {/* Pointer arrow pointing down to the (?) icon */}
                  <div
                    className="absolute top-full left-3 -mt-1 h-2 w-2 rotate-45 border-r border-b border-slate-700/90 bg-slate-900"
                    aria-hidden="true"
                  />
                </div>
              )}
            </div>
          </div>

          <span className="mt-1 block text-[11px] font-medium text-white/80 leading-snug">
            Measured by <span className="font-semibold">{tool}</span>
          </span>
        </div>

        {/* Translucent rounded icon tile - securely anchored on right */}
        <div
          className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur-sm text-white transition-transform group-hover:scale-105 shadow-2xs"
          aria-hidden="true"
        >
          <FallbackIcon />
        </div>
      </div>

      {/* Main Metric Figure & Outcome Badge */}
      <div className="relative z-10 mt-3.5 flex items-baseline justify-between gap-2 flex-wrap">
        <div className="flex items-baseline gap-2">
          <span
            data-testid="kpi-figure"
            className="font-mono text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums text-white"
          >
            {displayValue}
          </span>
          {previousFigure !== undefined && previousFigure !== figure && (
            <span className="font-mono text-xs text-white/75 font-medium">
              was <span className="line-through text-white/60">{previousFigure}</span>
            </span>
          )}
        </div>

        {outcome && (
          <span className="inline-flex items-center rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm shrink-0 shadow-2xs">
            {outcome}
          </span>
        )}
      </div>

      {/* Change line with arrow vs baseline run #38 */}
      <div className="relative z-10 mt-2.5 flex items-center gap-1.5 text-xs text-white/90">
        {changeDirection === 'down' ? (
          <span className="inline-flex items-center text-emerald-200">
            <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </span>
        ) : changeDirection === 'up' ? (
          <span className="inline-flex items-center text-amber-200">
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </span>
        ) : null}
        <span className="font-medium text-[11px] sm:text-xs leading-tight">{deltaText}</span>
      </div>
    </article>
  );
};
