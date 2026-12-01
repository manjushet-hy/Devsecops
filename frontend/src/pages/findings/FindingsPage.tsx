/**
 * Findings Page (Milestone M4)
 * Searchable, filterable security findings catalog across all pipeline scanners:
 * - Filtering by Security Tool (Trivy, Gitleaks, Checkov, SonarCloud, ZAP)
 * - Filtering by Severity (Critical, High, Medium, Low)
 * - Real-time search across title, rule ID, and file location
 * - Detailed remediation cards with "Why it matters" and "How to fix"
 * - Live NVD Intelligence modal integration querying GET /api/cves/{cve_id}
 */

import React, { useState, useMemo, useCallback } from 'react';
import { Search } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { FindingCard } from './components/FindingCard';
import { CveDetailModal } from './components/CveDetailModal';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { EmptyState } from '../../components/common/EmptyState';
import { useAsync } from '../../hooks/useAsync';
import { findingService } from '../../services/findingService';
import { Finding, SeverityLevel } from '../../types/models';

type ToolFilter = 'All' | 'Trivy' | 'Gitleaks' | 'Checkov' | 'SonarCloud' | 'OWASP ZAP';
type SeverityFilter = 'All' | SeverityLevel;
type StatusFilter = 'All' | 'Open' | 'Remediated';

// Severity hierarchy for deterministic sorting (Critical highest)
const SEVERITY_WEIGHT: Record<SeverityLevel, number> = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
  Info: 0,
};

export const FindingsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [toolFilter, setToolFilter] = useState<ToolFilter>('All');
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');

  // Active CVE for NVD intelligence modal
  const [selectedCveId, setSelectedCveId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch findings from services layer
  const fetchFindings = useCallback(async (): Promise<Finding[]> => {
    return findingService.getFindings();
  }, []);

  const { data: findings, loading, error, execute } = useAsync<Finding[]>(fetchFindings);

  // Handlers for NVD modal
  const handleOpenCveModal = (cveId: string) => {
    setSelectedCveId(cveId);
    setIsModalOpen(true);
  };

  const handleCloseCveModal = () => {
    setIsModalOpen(false);
    setSelectedCveId(null);
  };

  // Filter and sort findings
  const filteredFindings = useMemo(() => {
    if (!findings) return [];

    return findings
      .filter((finding) => {
        // Tool filter
        if (toolFilter !== 'All' && finding.tool !== toolFilter) return false;

        // Severity filter
        if (severityFilter !== 'All' && finding.severity !== severityFilter) return false;

        // Status filter
        if (statusFilter !== 'All' && finding.status !== statusFilter) return false;

        // Search query filter
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase().trim();
          const matchesTitle = finding.title.toLowerCase().includes(query);
          const matchesRule = finding.rule.toLowerCase().includes(query);
          const matchesFile = (finding.file || '').toLowerCase().includes(query);
          const matchesDesc = finding.description.toLowerCase().includes(query);
          const matchesTool = finding.tool.toLowerCase().includes(query);
          return matchesTitle || matchesRule || matchesFile || matchesDesc || matchesTool;
        }

        return true;
      })
      .sort((a, b) => {
        // Sort primarily by severity weight descending
        return (SEVERITY_WEIGHT[b.severity] || 0) - (SEVERITY_WEIGHT[a.severity] || 0);
      });
  }, [findings, toolFilter, severityFilter, statusFilter, searchQuery]);

  const resetFilters = () => {
    setSearchQuery('');
    setToolFilter('All');
    setSeverityFilter('All');
    setStatusFilter('All');
  };

  if (loading) {
    return (
      <div data-testid="findings-loading-state" className="space-y-6 animate-fade-in">
        <PageHeader
          title="Vulnerability & Compliance Findings"
          description="Filterable security findings catalog across pipeline tools with root-cause context and actionable advice."
          section="Analysis"
        />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <SkeletonLoader className="h-24" />
          <SkeletonLoader className="h-24" />
          <SkeletonLoader className="h-24" />
          <SkeletonLoader className="h-24" />
        </div>
        <SkeletonLoader className="h-14" />
        <div className="space-y-4">
          <SkeletonLoader className="h-44" />
          <SkeletonLoader className="h-44" />
        </div>
      </div>
    );
  }

  if (error || !findings) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title="Vulnerability & Compliance Findings"
          description="Filterable security findings catalog across pipeline tools with root-cause context and actionable advice."
          section="Analysis"
        />
        <ErrorState
          title="Failed to load security findings"
          message={error?.message || 'Unable to retrieve findings from the services layer.'}
          onRetry={execute}
        />
      </div>
    );
  }

  const criticalCount = findings.filter((f) => f.severity === 'Critical').length;
  const highCount = findings.filter((f) => f.severity === 'High').length;
  const remediatedCount = findings.filter((f) => f.status === 'Remediated').length;
  const openCount = findings.filter((f) => f.status === 'Open').length;

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Page Header */}
      <PageHeader
        title="Vulnerability & Compliance Findings"
        description="Filterable security findings catalog across pipeline tools with root-cause context, remediation guidance, and live NVD intelligence."
        section="Analysis"
      />

      {/* Summary KPI Tiles */}
      <section
        aria-label="Findings KPI Summary"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E]">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Issues Catalog
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {findings.length}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">across 5 scanners</span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Trivy, Gitleaks, Checkov, SonarCloud, ZAP
          </p>
        </div>

        <div className="rounded-2xl border border-red-200 bg-white p-5 shadow-sm dark:border-red-900/60 dark:bg-[#111A2E]">
          <span className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
            Critical Severity (Blockers)
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-red-600 dark:text-red-400">
              {criticalCount}
            </span>
            <span className="text-xs font-medium text-red-700 dark:text-red-300">CVSS 10.0 / Secret</span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Log4Shell CVE & Leaked AWS access key
          </p>
        </div>

        <div className="rounded-2xl border border-orange-200 bg-white p-5 shadow-sm dark:border-orange-900/60 dark:bg-[#111A2E]">
          <span className="text-xs font-semibold uppercase tracking-wider text-orange-700 dark:text-orange-400">
            High Severity Flaws
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-orange-700 dark:text-orange-400">
              {highCount}
            </span>
            <span className="text-xs font-medium text-orange-700 dark:text-orange-300">Code & IaC</span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            SQL injection & Privileged container
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm dark:border-emerald-900/60 dark:bg-[#111A2E]">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Remediation Status
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-700 dark:text-emerald-400">
              {remediatedCount}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              of {findings.length} fixed ({openCount} open)
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Verified in hardened production run #42
          </p>
        </div>
      </section>

      {/* Filter and Search Controls Toolbar */}
      <section
        aria-label="Findings Filters and Search"
        className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E] space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" aria-hidden="true" />
            <input
              type="text"
              data-testid="findings-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search findings by title, CVE, file, or tool..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/75 pl-9 pr-4 py-2 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-blue-400 dark:focus:bg-slate-900"
            />
          </div>

          {/* Severity & Status Dropdowns */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Severity Filter */}
            <select
              aria-label="Filter by Severity"
              data-testid="severity-filter-select"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as SeverityFilter)}
              className="rounded-xl border border-slate-200 bg-slate-50/75 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="All">All Severities</option>
              <option value="Critical">Critical Only</option>
              <option value="High">High Only</option>
              <option value="Medium">Medium Only</option>
              <option value="Low">Low Only</option>
            </select>

            {/* Status Filter */}
            <select
              aria-label="Filter by Status"
              data-testid="status-filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="rounded-xl border border-slate-200 bg-slate-50/75 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open Findings</option>
              <option value="Remediated">Remediated Findings</option>
            </select>
          </div>
        </div>

        {/* Security Tool Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1.5">
            Tool:
          </span>
          {(['All', 'Trivy', 'Gitleaks', 'Checkov', 'SonarCloud', 'OWASP ZAP'] as ToolFilter[]).map((tool) => (
            <button
              key={tool}
              type="button"
              data-testid={`tool-filter-${tool.toLowerCase().replace(/\s+/g, '-')}`}
              onClick={() => setToolFilter(tool)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                toolFilter === tool
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {tool}
            </button>
          ))}
        </div>
      </section>

      {/* Findings Catalog List */}
      <section aria-label="Security Findings List" className="space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
          <span>
            Showing <strong>{filteredFindings.length}</strong> of <strong>{findings.length}</strong> security findings
          </span>
          <span>Sorted by Severity (Highest to Lowest)</span>
        </div>

        {filteredFindings.length > 0 ? (
          <div className="space-y-4">
            {filteredFindings.map((finding) => (
              <FindingCard
                key={finding.id}
                finding={finding}
                onInspectCve={handleOpenCveModal}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No Security Findings Match"
            description="No vulnerability or compliance issues match your active search and filter combinations."
            actionLabel="Reset Search & Filters"
            onAction={resetFilters}
          />
        )}
      </section>

      {/* Real NVD Intelligence Modal */}
      <CveDetailModal
        cveId={selectedCveId}
        isOpen={isModalOpen}
        onClose={handleCloseCveModal}
      />
    </div>
  );
};
