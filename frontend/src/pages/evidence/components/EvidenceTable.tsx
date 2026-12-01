/**
 * Evidence Table Component
 * Searchable and filterable data table rendering official compliance audit artifacts
 * with verification status, file size, SHA-256 actions, and inspection modal triggers.
 */

import React, { useState, useMemo } from 'react';
import {
  Search,
  FileCode,
  Eye,
  Download,
  Copy,
  Check,
  ShieldCheck,
  Award,
  Filter,
} from 'lucide-react';
import { EvidenceItem } from '../../../types/models';
import { EmptyState } from '../../../components/common/EmptyState';

export interface EvidenceTableProps {
  evidence: EvidenceItem[];
  onSelectArtifact: (artifact: EvidenceItem) => void;
}

type FilterCategory = 'All' | 'Signatures' | 'Container & Code Scans' | 'IaC & Cloud' | 'DAST Security' | 'Cluster Admission';

export const EvidenceTable: React.FC<EvidenceTableProps> = ({
  evidence,
  onSelectArtifact,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<FilterCategory>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories: FilterCategory[] = [
    'All',
    'Signatures',
    'Container & Code Scans',
    'IaC & Cloud',
    'DAST Security',
    'Cluster Admission',
  ];

  const filteredEvidence = useMemo(() => {
    return evidence.filter((item) => {
      // Category filter
      if (activeCategory === 'Signatures' && !item.type.toLowerCase().includes('cosign') && !item.type.toLowerCase().includes('signature')) {
        return false;
      }
      if (
        activeCategory === 'Container & Code Scans' &&
        !item.type.toLowerCase().includes('trivy') &&
        !item.type.toLowerCase().includes('gitleaks') &&
        !item.type.toLowerCase().includes('sonarcloud')
      ) {
        return false;
      }
      if (activeCategory === 'IaC & Cloud' && !item.type.toLowerCase().includes('checkov')) {
        return false;
      }
      if (activeCategory === 'DAST Security' && !item.type.toLowerCase().includes('zap')) {
        return false;
      }
      if (activeCategory === 'Cluster Admission' && !item.type.toLowerCase().includes('kyverno')) {
        return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesTool = item.tool.toLowerCase().includes(query);
        const matchesType = item.type.toLowerCase().includes(query);
        const matchesHash = item.sha256 ? item.sha256.toLowerCase().includes(query) : false;
        return matchesName || matchesTool || matchesType || matchesHash;
      }

      return true;
    });
  }, [evidence, activeCategory, searchQuery]);

  const handleCopyHash = (id: string, hash?: string) => {
    if (!hash) return;
    navigator.clipboard.writeText(hash);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleQuickDownload = (item: EvidenceItem) => {
    const sampleContent = `// SAMPLE DATA — GateRail Preview Artifact (not produced by a live CI/CD run)\n// Name: ${item.name}\n// Type: ${item.type}\n// Tool: ${item.tool}\n// Run: #${item.runId}\n// Sample SHA-256: ${item.sha256 || 'N/A'}\n`;
    const blob = new Blob([sampleContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sample-${item.name}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 space-y-6">
      {/* Table Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center">
            <Award className="w-5 h-5 mr-2 text-blue-600 dark:text-blue-400" />
            Official Pipeline Evidence Registry
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Sample pipeline audit reports (Gitleaks, Checkov, Trivy JSON, ZAP, SonarCloud, Cosign, Kyverno) modeling Run #42. All SHA-256 values and downloads are sample preview data.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative min-w-[260px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search artifacts, tools, hashes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 dark:text-white placeholder-slate-400 transition-all"
            aria-label="Search compliance artifacts"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1" role="tablist" aria-label="Evidence artifact categories">
        <Filter className="w-4 h-4 text-slate-400 mr-1 flex-shrink-0" />
        {categories.map((cat) => {
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex-shrink-0 ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Artifacts Table */}
      {filteredEvidence.length === 0 ? (
        <EmptyState
          title="No compliance artifacts found"
          description="No audit artifacts matched your search query or filter category."
          actionLabel="Clear search query"
          onAction={() => {
            setSearchQuery('');
            setActiveCategory('All');
          }}
        />
      ) : (
        <div
          role="region"
          aria-label="Official compliance evidence artifacts table"
          className="overflow-x-auto"
        >
          <table className="w-full text-left border-collapse text-sm" aria-label="Official compliance evidence artifacts">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                <th scope="col" className="py-3 px-4">Artifact / File Name</th>
                <th scope="col" className="py-3 px-4">Tool Provenance</th>
                <th scope="col" className="py-3 px-4">Type</th>
                <th scope="col" className="py-3 px-4">Run</th>
                <th scope="col" className="py-3 px-4">Size</th>
                <th scope="col" className="py-3 px-4">Status</th>
                <th scope="col" className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-sans">
              {filteredEvidence.map((item) => {
                const isCopied = copiedId === item.id;
                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group"
                  >
                    {/* Artifact Name */}
                    <td className="py-3.5 px-4 font-mono font-medium text-slate-900 dark:text-white">
                      <div className="flex items-center space-x-2.5">
                        <div className="p-1.5 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-lg group-hover:scale-105 transition-transform">
                          <FileCode className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="block">{item.name}</span>
                          {item.sha256 && (
                            <span className="block text-[11px] text-slate-600 dark:text-slate-400 font-mono">
                              Sample SHA-256: {item.sha256.slice(0, 12)}...
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Tool */}
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 font-medium">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/60 dark:border-slate-700/60">
                        {item.tool}
                      </span>
                    </td>

                    {/* Type */}
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 text-xs">
                      {item.type}
                    </td>

                    {/* Run */}
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 font-mono text-xs">
                      #{item.runId}
                    </td>

                    {/* Size */}
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 font-mono text-xs">
                      {item.size}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800">
                        <ShieldCheck className="w-3 h-3 mr-1" />
                        {item.verificationStatus || 'Verified'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => onSelectArtifact(item)}
                          className="px-2.5 py-1 text-xs font-medium rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 transition-colors flex items-center space-x-1"
                          aria-label={`Inspect ${item.name}`}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect</span>
                        </button>

                        {item.sha256 && (
                          <button
                            onClick={() => handleCopyHash(item.id, item.sha256)}
                            className="p-1 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="Copy Sample SHA-256 Digest"
                            aria-label={`Copy Sample SHA-256 for ${item.name}`}
                          >
                            {isCopied ? (
                              <Check className="w-4 h-4 text-emerald-500" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        )}

                        <button
                          onClick={() => handleQuickDownload(item)}
                          className="p-1 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="Download Sample Artifact"
                          aria-label={`Download sample ${item.name}`}
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
