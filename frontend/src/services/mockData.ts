/**
 * GateRail Central Mock Data Repository
 * Ground-truth figures for pipeline stages, execution history (#42 to #38),
 * before/after vulnerability metrics, and computed timing summaries.
 */

import {
  Stage,
  Run,
  TrackedMetric,
  ToolRemediation,
  MetricSummary,
  KpiMetricItem,
} from '../types/models';
import { derivePipelineTimingSummary } from '../utils/pipelineTime';

export const BASELINE_RUN_SECONDS = 32;

export const MOCK_STAGES: Stage[] = [
  {
    id: 1,
    name: 'Gitleaks',
    tool: 'Gitleaks',
    durationSeconds: 12,
    category: 'Secret Scanning',
    gateRule: 'Exit 1 if any high-entropy secret, private key, or cloud token is detected.',
    description: 'Scans commit diffs and historical commits for hardcoded secrets before any build triggers.',
  },
  {
    id: 2,
    name: 'SonarCloud + Checkov',
    tool: 'SonarCloud / Checkov',
    durationSeconds: 65,
    category: 'SAST & IaC',
    gateRule: 'Zero blocker/critical bugs; fail on high-severity Terraform/Dockerfile misconfigurations.',
    description: 'Static application security testing and infrastructure-as-code linting against CIS benchmarks.',
  },
  {
    id: 3,
    name: 'Docker build + Trivy',
    tool: 'Trivy',
    durationSeconds: 100,
    category: 'Container CVE',
    gateRule: 'Zero CRITICAL severity CVEs allowed in OS packages or language dependencies.',
    description: 'Builds OCI container image and scans rootfs and application dependencies for vulnerabilities.',
  },
  {
    id: 4,
    name: 'Cosign + ECR push',
    tool: 'Cosign / ECR',
    durationSeconds: 22,
    category: 'Image Signing',
    gateRule: 'Cryptographic signature verified against KMS key before ECR release tag is pushed.',
    description: 'Signs container image using Sigstore Cosign with AWS KMS asymmetric key.',
  },
  {
    id: 5,
    name: 'Kyverno admission',
    tool: 'Kyverno',
    durationSeconds: 4,
    category: 'Admission Control',
    gateRule: 'Kubernetes admission controller rejects unsigned images, root user, or privileged containers.',
    description: 'Enforces Policy-as-Code admission rules on Amazon EKS at cluster admission time.',
  },
  {
    id: 6,
    name: 'ZAP scan',
    tool: 'OWASP ZAP',
    durationSeconds: 190,
    category: 'DAST',
    gateRule: 'Zero High or Medium risk dynamic vulnerabilities on the staging application.',
    description: 'Dynamic security testing executing active and passive scans against live container endpoints.',
  },
];

export const MOCK_RUNS: Run[] = [
  {
    id: 42,
    label: 'Passed',
    name: 'Hardened production release',
    status: 'Passed',
    commitHash: 'a7c92e1',
    branch: 'main',
    duration: '7m 05s',
    durationSeconds: 425,
    failedStageIndex: -1,
    message: 'All six gates passed. The image was signed and admitted.',
    timestamp: '2026-11-22T12:00:00Z',
    triggeredBy: 'GitHub Actions (push: main)',
  },
  {
    id: 41,
    label: 'Failed at Trivy',
    name: 'Log4Shell CVE in dependencies',
    status: 'Failed',
    commitHash: '8f2b1d0',
    branch: 'feature/login',
    duration: '2m 57s',
    durationSeconds: 177,
    failedStageIndex: 2,
    message: 'Stopped at Trivy: a critical vulnerability was found, so no image was released.',
    timestamp: '2026-11-22T10:45:00Z',
    triggeredBy: 'GitHub Actions (PR #14)',
    failedAt: 'Trivy (Container CVE)',
  },
  {
    id: 40,
    label: 'Failed at SonarCloud',
    name: 'Hardcoded SQL injection vulnerability',
    status: 'Failed',
    commitHash: '4e9a3c2',
    branch: 'fix/auth-token',
    duration: '1m 17s',
    durationSeconds: 77,
    failedStageIndex: 1,
    message: 'Stopped at the quality gate: fix the code issues first.',
    timestamp: '2026-11-22T09:15:00Z',
    triggeredBy: 'GitHub Actions (PR #12)',
    failedAt: 'SonarCloud (SAST)',
  },
  {
    id: 39,
    label: 'Failed at Gitleaks',
    name: 'AWS secret key in config',
    status: 'Failed',
    commitHash: '1b7f9a8',
    branch: 'chore/api-keys',
    duration: '12s',
    durationSeconds: 12,
    failedStageIndex: 0,
    message: 'Stopped at Gitleaks: a secret was found in the commit.',
    timestamp: '2026-11-21T16:30:00Z',
    triggeredBy: 'GitHub Actions (push: chore/api-keys)',
    failedAt: 'Gitleaks (Secret Scanning)',
  },
  {
    id: 38,
    label: 'Baseline (no gates)',
    name: 'Unprotected baseline deployment',
    status: 'Passed',
    commitHash: '9c4d2e0',
    branch: 'legacy-baseline',
    duration: '32s',
    durationSeconds: 32,
    failedStageIndex: -2,
    message: 'Baseline run with no gates, so nothing was blocked.',
    timestamp: '2026-11-20T14:00:00Z',
    triggeredBy: 'Manual Trigger',
  },
];

export const MOCK_TRACKED_METRICS: TrackedMetric[] = [
  { id: 'cves', label: 'Critical CVEs', tool: 'Trivy', before: 12, after: 0, category: 'Container' },
  { id: 'secrets', label: 'Leaked secrets', tool: 'Gitleaks', before: 4, after: 0, category: 'Secrets' },
  { id: 'misconfigs', label: 'Misconfigurations', tool: 'Checkov', before: 31, after: 3, category: 'IaC' },
  { id: 'zap', label: 'ZAP high alerts', tool: 'OWASP ZAP', before: 5, after: 0, category: 'DAST' },
  { id: 'unsigned', label: 'Unsigned images admitted', tool: 'Kyverno', before: 3, after: 0, category: 'Admission' },
];

export const MOCK_TOOL_REMEDIATIONS: ToolRemediation[] = [
  {
    tool: 'Trivy',
    category: 'Container CVE',
    before: 12,
    after: 0,
    eliminated: 12,
    total: 12,
    percentage: 100,
    color: '#047857', // emerald-700
  },
  {
    tool: 'Gitleaks',
    category: 'Secrets Scanning',
    before: 4,
    after: 0,
    eliminated: 4,
    total: 4,
    percentage: 100,
    color: '#2563EB', // blue-600
  },
  {
    tool: 'Checkov',
    category: 'IaC Security',
    before: 31,
    after: 3,
    eliminated: 28,
    total: 31,
    percentage: 90.3,
    color: '#0369A1', // sky-700
  },
  {
    tool: 'OWASP ZAP',
    category: 'DAST Testing',
    before: 5,
    after: 0,
    eliminated: 5,
    total: 5,
    percentage: 100,
    color: '#B45309', // amber-700
  },
  {
    tool: 'Kyverno',
    category: 'Admission Policy',
    before: 3,
    after: 0,
    eliminated: 3,
    total: 3,
    percentage: 100,
    color: '#BE123C', // rose-700
  },
];

export const MOCK_TIMING_SUMMARY = derivePipelineTimingSummary(BASELINE_RUN_SECONDS, MOCK_STAGES);

export const MOCK_KPIS: KpiMetricItem[] = [
  {
    id: 'kpi-cve',
    label: 'Critical CVEs',
    figure: 0,
    previousFigure: 12,
    tool: 'Trivy container scan',
    definition: 'Known Common Vulnerabilities and Exposures in container base image or packages rated CRITICAL (CVSS >= 9.0).',
    gradient: 'emerald',
    changeDirection: 'down',
    outcome: '100% eliminated',
  },
  {
    id: 'kpi-secrets',
    label: 'Leaked Secrets',
    figure: 0,
    previousFigure: 4,
    tool: 'Gitleaks secret scan',
    definition: 'Committed credentials, API tokens, AWS access keys, or private SSH certificates found in source repositories.',
    gradient: 'blue',
    changeDirection: 'down',
    outcome: 'Zero in release',
  },
  {
    id: 'kpi-iac',
    label: 'Misconfigurations',
    figure: 3,
    previousFigure: 31,
    tool: 'Checkov IaC scan',
    definition: 'Terraform, Dockerfile, and Kubernetes manifest violations against CIS security benchmarks.',
    gradient: 'cyan',
    changeDirection: 'down',
    outcome: '90.3% eliminated',
  },
  {
    id: 'kpi-time',
    label: 'Pipeline Duration',
    figure: MOCK_TIMING_SUMMARY.formattedTotal, // "7m 05s"
    previousFigure: MOCK_TIMING_SUMMARY.formattedBaseline, // "32s"
    tool: 'Security gate pipeline',
    definition: 'Total end-to-end execution runtime for run #42, including all 6 automated security validation gates.',
    gradient: 'orange-red',
    changeDirection: 'up',
    changeText: `${MOCK_TIMING_SUMMARY.formattedAdded} gate overhead vs baseline`,
    outcome: '+6m 33s overhead',
  },
];

export const MOCK_METRIC_SUMMARY: MetricSummary = {
  kpis: MOCK_KPIS,
  timing: MOCK_TIMING_SUMMARY,
  trackedMetrics: MOCK_TRACKED_METRICS,
  toolRemediations: MOCK_TOOL_REMEDIATIONS,
  stages: MOCK_STAGES,
  latestRun: MOCK_RUNS[0],
  headline: {
    totalTracked: 55,
    totalEliminated: 52,
    eliminatedPercentage: 94.5,
    summaryText: '52 of 55 tracked issues eliminated',
  },
};
