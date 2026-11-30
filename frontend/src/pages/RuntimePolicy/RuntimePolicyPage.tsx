/**
 * Runtime Policy Page (Milestone M6)
 * Kyverno Kubernetes admission controller operations center featuring:
 * 1. Top KPI status cards (Admission Reviews, Enforcement Mode, Blocked Pods, Admitted Releases)
 * 2. Interactive Policy Simulator evaluated via pure function with preset scenarios
 * 3. Searchable and filterable Cluster Admission Decision Log table
 * 4. Academic Viva Defense Callout (Why Kyverno vs OPA, Webhook architecture, Enforce mode)
 */

import React, { useCallback } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Server,
  Activity,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { PolicySimulator } from './components/PolicySimulator';
import { AdmissionLogTable } from './components/AdmissionLogTable';
import { KyvernoVivaCallout } from './components/KyvernoVivaCallout';
import { useAsync } from '../../hooks/useAsync';
import { policyService } from '../../services/policyService';
import { PolicyDecision } from '../../types/models';

export const RuntimePolicyPage: React.FC = () => {
  // Fetch admission decisions from services layer
  const fetchDecisions = useCallback(async (): Promise<PolicyDecision[]> => {
    return policyService.getPolicyDecisions();
  }, []);

  const { data: decisions, loading, error, execute } = useAsync<PolicyDecision[]>(fetchDecisions);

  if (loading) {
    return (
      <div data-testid="runtime-policy-loading-state" className="space-y-6 animate-fade-in">
        <PageHeader
          title="Kyverno Runtime Admission Simulator"
          description="Kubernetes admission controller evaluation rejecting unsigned images, root containers, and unapproved registries."
          section="Analysis"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SkeletonLoader className="h-24" />
          <SkeletonLoader className="h-24" />
          <SkeletonLoader className="h-24" />
          <SkeletonLoader className="h-24" />
        </div>
        <SkeletonLoader className="h-96" />
        <SkeletonLoader className="h-64" />
      </div>
    );
  }

  if (error || !decisions) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title="Kyverno Runtime Admission Simulator"
          description="Kubernetes admission controller evaluation rejecting unsigned images, root containers, and unapproved registries."
          section="Analysis"
        />
        <ErrorState
          title="Failed to load runtime admission records"
          message={error?.message || 'Unable to retrieve Kyverno admission reviews from the service layer.'}
          onRetry={execute}
        />
      </div>
    );
  }

  const totalReviews = decisions.length;
  const blockedCount = decisions.filter((d) => d.decision === 'Blocked').length;
  const allowedCount = decisions.filter((d) => d.decision === 'Allowed').length;

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Page Header */}
      <PageHeader
        title="Kyverno Runtime Admission Simulator"
        description="Kubernetes admission controller evaluation rejecting unsigned images, root containers, and unapproved registries."
        section="Analysis"
      />

      {/* Top KPI Metrics Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* KPI 1: Total Admission Reviews */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Admission Reviews</span>
            <Activity className="h-4 w-4 text-purple-500" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              data-testid="kpi-total-reviews"
              className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white"
            >
              {totalReviews}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              recorded webhook calls
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            ValidatingWebhook on Amazon EKS
          </p>
        </div>

        {/* KPI 2: Enforcement Mode */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Enforcement Mode</span>
            <Server className="h-4 w-4 text-blue-500" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              data-testid="kpi-enforcement-mode"
              className="text-2xl sm:text-3xl font-extrabold text-blue-600 dark:text-blue-400"
            >
              Enforce
            </span>
            <span className="rounded-md bg-blue-100 px-1.5 py-0.5 text-xs font-bold text-blue-800 dark:bg-blue-950 dark:text-blue-300">
              Active
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Synchronous HTTP 403 block on violation
          </p>
        </div>

        {/* KPI 3: Blocked Violations */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Blocked Non-Compliant</span>
            <ShieldAlert className="h-4 w-4 text-red-500" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              data-testid="kpi-blocked-count"
              className="text-2xl sm:text-3xl font-extrabold text-red-600 dark:text-red-400"
            >
              {blockedCount}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              pods rejected
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Unsigned images, root UIDs, privileged pods
          </p>
        </div>

        {/* KPI 4: Admitted Releases */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Admitted Releases</span>
            <ShieldCheck className="h-4 w-4 text-emerald-500" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              data-testid="kpi-allowed-count"
              className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400"
            >
              {allowedCount}
            </span>
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              Run #42 Verified
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Cosign signed & least-privilege pod
          </p>
        </div>
      </div>

      {/* Interactive Policy Simulator */}
      <PolicySimulator />

      {/* Kyverno Cluster Admission Decision Log Table */}
      <AdmissionLogTable decisions={decisions} />

      {/* Academic Viva Defense Callout */}
      <KyvernoVivaCallout />
    </div>
  );
};
