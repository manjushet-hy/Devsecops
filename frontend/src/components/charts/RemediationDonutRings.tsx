/**
 * Remediation Progress Donut Rings Component
 * Renders circular SVG donut rings per security tool:
 * - Percentage in the center
 * - Tool name and eliminated issue delta below
 * - Accessible hidden data table and text summary for screen readers
 */

import React from 'react';
import { ToolRemediation } from '../../types/models';
import { MOCK_TOOL_REMEDIATIONS } from '../../services/mockData';

export interface RemediationDonutRingsProps {
  remediations?: ToolRemediation[];
  className?: string;
}

export const RemediationDonutRings: React.FC<RemediationDonutRingsProps> = ({
  remediations = MOCK_TOOL_REMEDIATIONS,
  className = '',
}) => {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className={`pt-2 min-w-0 overflow-hidden w-full ${className}`}>
      {/* Screen Reader Table */}
      <table className="sr-only">
        <caption>Vulnerability remediation percentage and counts by security tool</caption>
        <thead>
          <tr>
            <th scope="col">Security Tool</th>
            <th scope="col">Category</th>
            <th scope="col">Baseline Issues</th>
            <th scope="col">Remediated Issues</th>
            <th scope="col">Percentage Resolved</th>
          </tr>
        </thead>
        <tbody>
          {remediations.map((r) => (
            <tr key={r.tool}>
              <th scope="row">{r.tool}</th>
              <td>{r.category}</td>
              <td>{r.before}</td>
              <td>{r.after}</td>
              <td>{r.percentage}%</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Screen Reader Text Summary */}
      <p className="sr-only">
        Remediation summary: {remediations.map((r) => `${r.tool}: ${r.percentage}% resolved (${r.before} to ${r.after})`).join(', ')}.
      </p>

      {/* Visual Donut Rings Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3.5 sm:gap-4">
        {remediations.map((ring) => {
          const strokeDashoffset = circumference - (ring.percentage / 100) * circumference;

          return (
            <div
              key={ring.tool}
              data-testid={`donut-ring-${ring.tool.toLowerCase().replace(/\s+/g, '-')}`}
              className="flex flex-col items-center rounded-xl p-3 text-center transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40 min-w-0"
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
                    stroke={ring.color}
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
                  {ring.category}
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
    </div>
  );
};
