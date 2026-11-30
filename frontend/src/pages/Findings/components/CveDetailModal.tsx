/**
 * CVE Detail Modal Component (Milestones B2 & M4)
 * Live NVD vulnerability intelligence modal querying GET /api/cves/{cve_id}.
 * Displays real NIST NVD metrics:
 * - CVSS v3.1 base score, severity badge, and vector
 * - CISA Known Exploited Vulnerability (KEV) flag and exploitation notice
 * - CWE weakness taxonomy
 * - Official NIST descriptions and reference count
 */

import React, { useEffect, useCallback } from 'react';
import {
  X,
  Database,
  Flame,
} from 'lucide-react';
import { cveService } from '../../../services/cveService';
import { useAsync } from '../../../hooks/useAsync';
import { CveDetail } from '../../../types/models';
import { SkeletonLoader } from '../../../components/common/SkeletonLoader';
import { ErrorState } from '../../../components/common/ErrorState';

export interface CveDetailModalProps {
  cveId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export const CveDetailModal: React.FC<CveDetailModalProps> = ({
  cveId,
  isOpen,
  onClose,
}) => {
  const fetchCve = useCallback(async (): Promise<CveDetail | null> => {
    if (!cveId) return null;
    return cveService.getCveDetails(cveId);
  }, [cveId]);

  const { data: cve, loading, error, execute } = useAsync<CveDetail | null>(fetchCve, false);

  // Trigger query when modal opens with a valid cveId
  useEffect(() => {
    if (isOpen && cveId) {
      execute();
    }
  }, [isOpen, cveId, execute]);

  // Handle ESC key press to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !cveId) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cve-modal-title"
      data-testid="cve-detail-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
    >
      <div
        className="relative w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#111A2E] max-h-[90vh] overflow-y-auto"
      >
        {/* Close Button */}
        <button
          type="button"
          aria-label="Close CVE Intelligence modal"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
            <Database className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                National Vulnerability Database (NIST)
              </span>
              <span className="rounded bg-emerald-100 px-1.5 py-0.2 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                Live SQLite
              </span>
            </div>
            <h2
              id="cve-modal-title"
              className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white font-mono"
            >
              {cveId}
            </h2>
          </div>
        </div>

        {/* Modal Content */}
        <div className="mt-4 space-y-4">
          {loading && (
            <div data-testid="cve-modal-loading" className="space-y-4 py-4">
              <SkeletonLoader className="h-6 w-3/4" />
              <div className="grid grid-cols-2 gap-3">
                <SkeletonLoader className="h-20" />
                <SkeletonLoader className="h-20" />
              </div>
              <SkeletonLoader className="h-24" />
            </div>
          )}

          {error && (
            <ErrorState
              title={`Unable to fetch ${cveId}`}
              message={error.message || 'The requested CVE record could not be found in the local database.'}
              onRetry={execute}
            />
          )}

          {!loading && !error && cve && (
            <div data-testid="cve-modal-content" className="space-y-4">
              {/* CISA KEV Banner (if exploited in the wild) */}
              {cve.knownExploited?.flag && (
                <div
                  data-testid="cisa-kev-banner"
                  className="rounded-xl border border-red-300 bg-red-50/90 p-3.5 dark:border-red-900/60 dark:bg-red-950/40"
                >
                  <div className="flex items-start gap-2.5">
                    <Flame className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-red-800 dark:text-red-300">
                        CISA Known Exploited Vulnerability (Active Threat)
                      </span>
                      <p className="mt-0.5 text-xs font-semibold text-red-900 dark:text-red-200">
                        {cve.knownExploited.name || 'Exploited in the wild according to CISA KEV Catalog.'}
                      </p>
                      {cve.knownExploited.added && (
                        <span className="block mt-1 text-[11px] text-red-700 dark:text-red-300">
                          Added to Federal KEV Catalog: <strong>{cve.knownExploited.added}</strong>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* CVSS Score & Severity Tile */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    CVSS v3.1 Base Score
                  </span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-2xl font-black text-red-600 dark:text-red-400">
                      {cve.cvss?.score?.toFixed(1) || 'N/A'}
                    </span>
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-800 dark:bg-red-950 dark:text-red-300">
                      {cve.cvss?.severity || 'UNKNOWN'}
                    </span>
                  </div>
                  <span className="mt-1.5 block text-[10px] font-mono text-slate-500 truncate" title={cve.cvss?.vector || ''}>
                    {cve.cvss?.vector || 'No vector available'}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Weakness & Taxonomy
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {cve.cwe && cve.cwe.length > 0 ? (
                      cve.cwe.map((cweId) => (
                        <span
                          key={cweId}
                          className="rounded bg-blue-100 px-2 py-0.5 text-xs font-mono font-semibold text-blue-800 dark:bg-blue-950 dark:text-blue-300"
                        >
                          {cweId}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400">No CWE assigned</span>
                    )}
                  </div>
                  <span className="mt-2 block text-[11px] text-slate-500 dark:text-slate-400">
                    Verified References: <strong>{cve.referenceCount} links</strong>
                  </span>
                </div>
              </div>

              {/* Official NIST Description */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-1">
                  Official NIST Description
                </span>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {cve.description || 'No description provided by NVD.'}
                </p>
              </div>

              {/* Data Provenance & Attribution */}
              <div className="flex items-center justify-between pt-2 text-[11px] text-slate-400 dark:text-slate-500 border-t border-slate-100 dark:border-slate-800">
                <span>NVD Status: <strong>{cve.status || 'Analyzed'}</strong></span>
                <span>Published: <strong>{cve.published?.split('T')[0] || 'Unknown'}</strong></span>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="mt-6 flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            Close Intelligence View
          </button>
        </div>
      </div>
    </div>
  );
};
