/**
 * Remediation Progress Donut Rings Component
 * Renders circular SVG donut rings per security tool:
 * - Percentage in the center
 * - Tool name and eliminated issue delta below
 * - Accessible ARIA labels and tabular figures
 */

import React from 'react';
import { TRACKED_METRICS } from '../../data/missionControlData';

interface RingData {
  id: string;
  name: string;
  tool: string;
  before: number;
  after: number;
  percentage: number;
  colorHex: string;
}

export const RemediationDonutRings: React.FC = () => {
  const rings: RingData[] = TRACKED_METRICS.map((m) => {
    const eliminated = m.before - m.after;
    const percentage = m.before > 0 ? Math.round((eliminated / m.before) * 100) : 100;
    let colorHex = '#2563EB'; // Blue
    if (m.tool.toLowerCase().includes('trivy')) colorHex = '#DC2626'; // Red
    else if (m.tool.toLowerCase().includes('gitleaks')) colorHex = '#D97706'; // Amber
    else if (m.tool.toLowerCase().includes('checkov')) colorHex = '#4F46E5'; // Indigo
    else if (m.tool.toLowerCase().includes('zap')) colorHex = '#7C3AED'; // Purple
    else if (m.tool.toLowerCase().includes('kyverno')) colorHex = '#059669'; // Emerald

    return {
      id: m.id,
      name: m.label,
      tool: m.tool,
      before: m.before,
      after: m.after,
      percentage,
      colorHex,
    };
  });

  const radius = 38;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 pt-2">
      {rings.map((ring) => {
        const strokeDashoffset = circumference - (ring.percentage / 100) * circumference;

        return (
          <div
            key={ring.id}
            data-testid={`donut-ring-${ring.id}`}
            className="flex flex-col items-center rounded-xl p-3 text-center transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
          >
            {/* SVG Circular Donut Ring */}
            <div className="relative flex h-24 w-24 items-center justify-center">
              <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 100 100">
                {/* Background Ring */}
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  className="stroke-slate-100 dark:stroke-slate-800"
                  strokeWidth="8"
                  fill="none"
                />
                {/* Foreground Colored Progress Ring */}
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  stroke={ring.colorHex}
                  strokeWidth="8"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="none"
                  className="transition-all duration-700 ease-out"
                />
              </svg>

              {/* Percentage in Centre */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-base font-extrabold tabular-nums text-slate-900 dark:text-slate-100">
                  {ring.percentage}%
                </span>
                <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">
                  Fixed
                </span>
              </div>
            </div>

            {/* Label and Tool Details Below */}
            <div className="mt-2.5">
              <h4 className="font-semibold text-xs text-slate-900 dark:text-slate-200 truncate max-w-[120px]">
                {ring.name}
              </h4>
              <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {ring.tool}
              </p>
              <p className="font-mono text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                {ring.before} ➔ {ring.after}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

