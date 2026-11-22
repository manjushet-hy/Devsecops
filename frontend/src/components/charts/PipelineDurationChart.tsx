/**
 * Pipeline Duration Trend Chart Component
 * Smooth area chart using Recharts with gradient fill, dashed grid lines,
 * and custom tooltip showing run execution times and outcomes.
 */

import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

interface RunDataPoint {
  run: string;
  name: string;
  durationSeconds: number;
  formattedDuration: string;
  status: 'Passed' | 'Failed';
  failedAt?: string;
}

const DATA: RunDataPoint[] = [
  { run: '#38', name: 'Baseline (no gates)', durationSeconds: 32, formattedDuration: '32s', status: 'Passed' },
  { run: '#39', name: 'Leaked AWS key', durationSeconds: 12, formattedDuration: '12s', status: 'Failed', failedAt: 'Gitleaks' },
  { run: '#40', name: 'High severity bug', durationSeconds: 77, formattedDuration: '1m 17s', status: 'Failed', failedAt: 'SonarCloud' },
  { run: '#41', name: 'Log4Shell CVE', durationSeconds: 177, formattedDuration: '2m 57s', status: 'Failed', failedAt: 'Trivy' },
  { run: '#42', name: 'Hardened production release', durationSeconds: 425, formattedDuration: '7m 05s', status: 'Passed' },
];

export const PipelineDurationChart: React.FC = () => {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="durationGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563EB" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.6} />
          <XAxis
            dataKey="run"
            tickLine={false}
            axisLine={{ stroke: '#E2E8F0' }}
            tick={{ fontSize: 12, fill: '#64748B' }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: '#64748B' }}
            tickFormatter={(val) => `${Math.round(val / 60)}m`}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const item = payload[0].payload as RunDataPoint;
                return (
                  <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900 text-xs">
                    <p className="font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between gap-4">
                      <span>Run {item.run}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          item.status === 'Passed'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400'
                        }`}
                      >
                        {item.status}
                      </span>
                    </p>
                    <p className="mt-1 text-slate-500 dark:text-slate-400">{item.name}</p>
                    <p className="mt-2 font-mono font-semibold text-blue-600 dark:text-blue-400">
                      Duration: {item.formattedDuration} ({item.durationSeconds}s)
                    </p>
                    {item.failedAt && (
                      <p className="font-mono text-[11px] text-rose-600 dark:text-rose-400 mt-0.5">
                        Halted by: {item.failedAt}
                      </p>
                    )}
                  </div>
                );
              }
              return null;
            }}
          />
          <Area
            type="monotone"
            dataKey="durationSeconds"
            stroke="#2563EB"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#durationGradient)"
            dot={{ r: 4, fill: '#2563EB', strokeWidth: 2, stroke: '#FFFFFF' }}
            activeDot={{ r: 6, fill: '#1D4ED8', stroke: '#FFFFFF', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

