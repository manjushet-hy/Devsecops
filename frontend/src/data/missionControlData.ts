/**
 * Mission Control Mock Data Store
 * Ground truth figures for pipeline gate timings, historical runs, and before/after comparisons.
 */

import { GateStage, PipelineRun, TrackedMetric } from '../types/missionControl';

export const BASELINE_RUN_SECONDS = 32;

export const GATE_STAGES: GateStage[] = [
  { id: 1, name: 'Gitleaks', tool: 'Gitleaks', durationSeconds: 12 },
  { id: 2, name: 'SonarCloud + Checkov', tool: 'SonarCloud / Checkov', durationSeconds: 65 },
  { id: 3, name: 'Docker build + Trivy', tool: 'Trivy', durationSeconds: 100 },
  { id: 4, name: 'Cosign + ECR push', tool: 'Cosign / ECR', durationSeconds: 22 },
  { id: 5, name: 'Kyverno admission', tool: 'Kyverno', durationSeconds: 4 },
  { id: 6, name: 'ZAP scan', tool: 'OWASP ZAP', durationSeconds: 190 },
];

export const PIPELINE_RUNS: PipelineRun[] = [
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
  },
  {
    id: 41,
    label: 'Failed at Trivy',
    name: 'Log4Shell CVE in demo app',
    status: 'Failed',
    commitHash: '3f8b02c',
    branch: 'fix/deps',
    duration: '2m 57s',
    durationSeconds: 177,
    failedStageIndex: 2,
    message: 'Stopped at Trivy: a critical vulnerability was found, so no image was released.',
  },
  {
    id: 40,
    label: 'Failed at SonarCloud',
    name: 'SQL injection flaw in auth route',
    status: 'Failed',
    commitHash: '9d21e84',
    branch: 'feature/auth',
    duration: '1m 17s',
    durationSeconds: 77,
    failedStageIndex: 1,
    message: 'Stopped at the quality gate: fix the code issues first.',
  },
  {
    id: 39,
    label: 'Failed at Gitleaks',
    name: 'Accidental AWS secret commit',
    status: 'Failed',
    commitHash: '5e01f72',
    branch: 'feature/api',
    duration: '12s',
    durationSeconds: 12,
    failedStageIndex: 0,
    message: 'Stopped at Gitleaks: a secret was found in the commit.',
  },
  {
    id: 38,
    label: 'Baseline',
    name: 'Initial baseline (no gates)',
    status: 'Passed',
    commitHash: '1b44d90',
    branch: 'main',
    duration: '32s',
    durationSeconds: 32,
    failedStageIndex: -2,
    message: 'Baseline run with no gates, so nothing was blocked.',
  },
];

export const TRACKED_METRICS: TrackedMetric[] = [
  { id: 'cves', label: 'Critical CVEs', tool: 'Trivy', before: 12, after: 0 },
  { id: 'secrets', label: 'Leaked secrets', tool: 'Gitleaks', before: 4, after: 0 },
  { id: 'misconfigs', label: 'Misconfigurations', tool: 'Checkov', before: 31, after: 3 },
  { id: 'zap', label: 'ZAP high alerts', tool: 'ZAP', before: 5, after: 0 },
  { id: 'unsigned', label: 'Unsigned images admitted', tool: 'Kyverno', before: 3, after: 0 },
];

/**
 * Format duration seconds into concise human-readable time (e.g. 1m 05s, 32s).
 */
export const formatDuration = (totalSeconds: number): string => {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
};

