/**
 * Pipeline Duration Trend Chart Component
 * Smooth area chart using Recharts with gradient fill, interactive toggle filter,
 * custom tooltip, and accessible data table for screen readers.
 */

import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Run } from '../../types/models';
import { MOCK_RUNS } from '../../services/mockData';

export interface PipelineDurationChartProps {
  runs?: Run[];
  className?: string;
}

export type ChartRunFilter = 'all' | 'passed' | 'failed';

export const PipelineDurationChart: React.FC<PipelineDurationChartProps> = ({
  runs = MOCK_RUNS,
  className = '',
}) => {
  const [filter, setFilter] = useState<ChartRunFilter>('all');

  // Sort runs chronologically (lowest ID first)
  const sortedRuns = useMemo(() => {
    return [...runs].sort((a, b) => a.id - b.id);
  }, [runs]);

  // Apply toggle filter
  const filteredRuns = useMemo(() => {
    if (filter === 'passed') return sortedRuns.filter((r) => r.status === 'Passed');
    if (filter === 'failed') return sortedRuns.filter((r) => r.status === 'Failed');
    return sortedRuns;
  }, [sortedRuns, filter]);

  const chartData = useMemo(() => {
    return filteredRuns.map((r) => ({
      run: `#${r.id}`,
      id: r.id,
      name: r.name,
      durationSeconds: r.durationSeconds,
      formattedDuration: r.duration,
      status: r.status,
      failedAt: r.failedAt,
    }));
  }, [filteredRuns]);

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Chart Filter Toggle Bar */}
      <div className="flex items-center justify-between gap-2 px-1 text-xs">
        <span className="font-medium text-slate-500 dark:text-slate-400">Filter Runs:</span>
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-800 dark:bg-slate-900/60" role="group" aria-label="Pipeline Run Filters">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
              filter === 'all'
                ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            All ({sortedRuns.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('passed')}
            className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
              filter === 'passed'
                ? 'bg-white text-emerald-700 shadow-xs dark:bg-slate-800 dark:text-emerald-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            Passed ({sortedRuns.filter((r) => r.status === 'Passed').length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('failed')}
            className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
              filter === 'failed'
                ? 'bg-white text-rose-700 shadow-xs dark:bg-slate-800 dark:text-rose-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            Failed ({sortedRuns.filter((r) => r.status === 'Failed').length})
          </button>
        </div>
      </div>

      {/* Screen Reader Table */}
      <table className="sr-only">
        <caption>Pipeline run duration and execution outcomes</caption>
        <thead>
          <tr>
            <th scope="col">Run ID</th>
            <th scope="col">Run Name</th>
            <th scope="col">Status</th>
            <th scope="col">Duration</th>
            <th scope="col">Duration (Seconds)</th>
          </tr>
        </thead>
        <tbody>
          {chartData.map((d) => (
            <tr key={d.id}>
              <th scope="row">{d.run}</th>
              <td>{d.name}</td>
              <td>{d.status}</td>
              <td>{d.formattedDuration}</td>
              <td>{d.durationSeconds}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Screen Reader Text Summary */}
      <p className="sr-only">
        Chart shows pipeline duration trending from 32s for baseline run #38 up to 7m 05s for hardened release #42.
      </p>

      {/* Responsive Recharts Area */}
      <div className="h-60 w-full min-w-0 overflow-hidden" data-testid="pipeline-duration-chart">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                  const item = payload[0].payload;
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
    </div>
  );
};
