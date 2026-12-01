/**
 * Latest Runs Summary Card Component
 * Displays the recent CI/CD pipeline executions (#42 down to #38):
 * - Run number and commit hash
 * - Branch name and trigger
 * - Outcome status badge (Passed / Failed)
 * - Duration and failure reason
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Run } from '../../types/models';
import { MOCK_RUNS } from '../../services/mockData';
import { StatusBadge } from './StatusBadge';
import { GitCommit, GitBranch, Clock } from 'lucide-react';

export interface LatestRunsCardProps {
  runs?: Run[];
  className?: string;
}

export const LatestRunsCard: React.FC<LatestRunsCardProps> = ({
  runs = MOCK_RUNS,
  className = '',
}) => {
  return (
    <div
      role="region"
      aria-label="Recent pipeline executions table"
      className={`overflow-x-auto w-full max-w-full ${className}`}
    >
      <table className="w-full min-w-[640px] text-left text-xs">
        <thead className="border-b border-slate-100 bg-slate-50/75 dark:border-slate-800 dark:bg-slate-900/50 text-slate-600 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
          <tr>
            <th scope="col" className="px-4 py-3">Run</th>
            <th scope="col" className="px-4 py-3">Commit</th>
            <th scope="col" className="px-4 py-3">Outcome</th>
            <th scope="col" className="px-4 py-3">Duration</th>
            <th scope="col" className="px-4 py-3">Gate Decision</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
          {runs.map((run) => (
            <tr
              key={run.id}
              className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
            >
              <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                <Link
                  to="/runs"
                  aria-label={`Inspect pipeline run ${run.id}`}
                  className="font-mono text-blue-600 dark:text-blue-400 font-bold hover:underline focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
                >
                  {run.id}
                </Link>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 font-normal mt-0.5">
                  {run.name}
                </span>
              </td>
              <td className="px-4 py-3 font-mono">
                <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <GitCommit className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>{run.commitHash}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                  <GitBranch className="h-3 w-3" aria-hidden="true" />
                  <span>{run.branch}</span>
                </div>
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={run.status} />
              </td>
              <td className="px-4 py-3 font-mono font-medium">
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>{run.duration}</span>
                </div>
              </td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                {run.message}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

