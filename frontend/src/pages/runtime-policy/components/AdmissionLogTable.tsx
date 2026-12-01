/**
 * AdmissionLogTable Component (Milestone M6)
 * Searchable and filterable data table displaying live Kyverno admission decisions:
 * Allowed releases, blocked unsigned images, and rejected privileged pods.
 */

import React, { useState, useMemo } from 'react';
import {
  Search,
  ShieldCheck,
  ShieldAlert,
  Server,
  Layers,
} from 'lucide-react';
import { PolicyDecision } from '../../../types/models';

export interface AdmissionLogTableProps {
  decisions: PolicyDecision[];
}

export const AdmissionLogTable: React.FC<AdmissionLogTableProps> = ({ decisions }) => {
  const [filterDecision, setFilterDecision] = useState<'All' | 'Allowed' | 'Blocked'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBlockedFirst, setSortBlockedFirst] = useState(false);

  // Filtered decisions based on pill and search query
  const filteredDecisions = useMemo(() => {
    const filtered = decisions.filter((d) => {
      // 1. Decision filter
      if (filterDecision !== 'All' && d.decision !== filterDecision) {
        return false;
      }

      // 2. Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchResource = d.resource.toLowerCase().includes(q);
        const matchPolicy = d.policyName.toLowerCase().includes(q);
        const matchReason = d.reason.toLowerCase().includes(q);
        return matchResource || matchPolicy || matchReason;
      }

      return true;
    });
    if (!sortBlockedFirst) {
      return filtered;
    }
    return [...filtered].sort((a, b) => a.decision.localeCompare(b.decision));
  }, [decisions, filterDecision, searchQuery, sortBlockedFirst]);

  const allowedCount = decisions.filter((d) => d.decision === 'Allowed').length;
  const blockedCount = decisions.filter((d) => d.decision === 'Blocked').length;

  return (
    <section
      data-testid="kyverno-admission-log-section"
      aria-label="Kyverno Admission Control Audit Log"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E] space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Cluster Admission Decision Log
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time audit events recorded by the Kyverno ValidatingWebhookConfiguration on Amazon EKS.
          </p>
        </div>

        {/* Filter Outcome Pills */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          <button
            type="button"
            data-testid="filter-decision-all"
            onClick={() => setFilterDecision('All')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
              filterDecision === 'All'
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-600'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            All ({decisions.length})
          </button>
          <button
            type="button"
            data-testid="filter-decision-allowed"
            onClick={() => setFilterDecision('Allowed')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
              filterDecision === 'Allowed'
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-600'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            Allowed ({allowedCount})
          </button>
          <button
            type="button"
            data-testid="filter-decision-blocked"
            onClick={() => setFilterDecision('Blocked')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
              filterDecision === 'Blocked'
                ? 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300 border border-red-600'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            Blocked ({blockedCount})
          </button>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" aria-hidden="true" />
        <input
          type="text"
          data-testid="policy-log-search-input"
          placeholder="Filter audit log by pod resource, policy name, or rejection reason..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
        />
      </div>

      {/* Decisions Data Table */}
      <div
        role="region"
        aria-label="Kyverno cluster admission audit log table"
        className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800"
      >
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            <tr>
              <th scope="col" className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => setSortBlockedFirst((prev) => !prev)}
                  className="inline-flex items-center gap-1 font-bold uppercase tracking-wider hover:text-slate-900 dark:hover:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
                >
                  Decision {sortBlockedFirst ? '(A→B)' : ''}
                </button>
              </th>
              <th scope="col" className="px-4 py-3">Resource</th>
              <th scope="col" className="px-4 py-3">Policy Name</th>
              <th scope="col" className="px-4 py-3">Admission Reason & Audit Detail</th>
              <th scope="col" className="px-4 py-3">Enforcer</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-[#111A2E]">
            {filteredDecisions.length > 0 ? (
              filteredDecisions.map((decision) => (
                <tr
                  key={decision.id}
                  data-testid={`decision-row-${decision.id}`}
                  className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                >
                  {/* Decision Badge */}
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-extrabold uppercase ${
                        decision.decision === 'Allowed'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                      }`}
                    >
                      {decision.decision === 'Allowed' ? (
                        <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                      )}
                      <span>{decision.decision}</span>
                    </span>
                  </td>

                  {/* Resource */}
                  <td className="px-4 py-3 font-mono font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <Server className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span>{decision.resource}</span>
                    </div>
                  </td>

                  {/* Policy Name */}
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-mono text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {decision.policyName}
                    </span>
                  </td>

                  {/* Reason */}
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300 max-w-md">
                    <p className="line-clamp-2 leading-relaxed">{decision.reason}</p>
                  </td>

                  {/* Enforcer */}
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      <Layers className="h-3 w-3 text-purple-600 dark:text-purple-400" aria-hidden="true" />
                      <span>{decision.enforcedBy} v1.11</span>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">
                  No admission decisions match the current query or filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

