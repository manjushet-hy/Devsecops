/**
 * Core Domain Models & API Contracts for GateRail DevSecOps Platform
 * Formal typed models for pipeline executions, security stages, metrics, and compliance findings.
 */

export type SeverityLevel = 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';
export type GateStatus = 'idle' | 'running' | 'passed' | 'failed' | 'skipped';
export type RunOutcome = 'Passed' | 'Failed';

/**
 * GateStage definition representing an individual security or verification gate in the pipeline.
 */
export interface Stage {
  id: number;
  name: string;
  tool: string;
  durationSeconds: number;
  category: 'Secret Scanning' | 'SAST & IaC' | 'Container CVE' | 'Image Signing' | 'Admission Control' | 'DAST';
  gateRule: string;
  description: string;
}

/**
 * Pipeline Run execution record (runs #42 down to #38 baseline).
 */
export interface Run {
  id: number;
  label: string;
  name: string;
  status: RunOutcome;
  commitHash: string;
  branch: string;
  duration: string;
  durationSeconds: number;
  failedStageIndex: number; // -1 for passed, 0-5 for failed stage index, -2 for baseline (no gates)
  message: string;
  timestamp: string;
  triggeredBy: string;
  failedAt?: string;
}

/**
 * Individual security metric tracked across before (baseline) and after (remediated) states.
 */
export interface TrackedMetric {
  id: string;
  label: string;
  tool: string;
  before: number;
  after: number;
  unit?: string;
  category?: string;
}

/**
 * Per-tool remediation progress summary.
 */
export interface ToolRemediation {
  tool: string;
  category: string;
  before: number;
  after: number;
  eliminated: number;
  total: number;
  percentage: number;
  color: string;
}

/**
 * Computed timing overhead and accumulation figures.
 */
export interface PipelineTimingSummary {
  baselineSeconds: number;
  addedSeconds: number;
  totalSeconds: number;
  formattedBaseline: string;
  formattedAdded: string;
  formattedTotal: string;
}

/**
 * Top-level dashboard metric card specification.
 */
export interface KpiMetricItem {
  id: string;
  label: string;
  figure: string | number;
  previousFigure?: string | number;
  tool: string;
  definition: string;
  gradient: 'blue' | 'emerald' | 'cyan' | 'orange-red' | 'amber';
  changeDirection: 'down' | 'up' | 'neutral';
  changeText?: string;
  outcome?: string;
}

/**
 * Aggregated summary contract matching GET /api/summary.
 */
export interface MetricSummary {
  kpis: KpiMetricItem[];
  timing: PipelineTimingSummary;
  trackedMetrics: TrackedMetric[];
  toolRemediations: ToolRemediation[];
  stages: Stage[];
  latestRun: Run;
  headline: {
    totalTracked: number;
    totalEliminated: number;
    eliminatedPercentage: number;
    summaryText: string;
  };
}

/**
 * Finding model for security issues catalog (M4).
 */
export interface Finding {
  id: string;
  title: string;
  tool: string;
  severity: SeverityLevel;
  file?: string;
  line?: number;
  rule: string;
  description: string;
  fixGuidance: string;
  status: 'Open' | 'Remediated' | 'Suppressed';
}

/**
 * Kyverno Admission Controller decision record (M6).
 */
export interface PolicyDecision {
  id: string;
  timestamp: string;
  resource: string;
  policyName: string;
  decision: 'Allowed' | 'Blocked';
  reason: string;
  enforcedBy: 'Kyverno';
}

/**
 * Compliance audit evidence artifact (M7).
 */
export interface EvidenceItem {
  id: string;
  name: string;
  type: string;
  tool: string;
  runId: number;
  timestamp: string;
  downloadUrl: string;
  size: string;
  sha256?: string;
  description?: string;
  verificationStatus?: 'Verified' | 'Attested' | 'Archived';
}

/**
 * Tool deep-dive stage analysis contract (M5).
 */
export interface ToolAnalysis {
  tool: string;
  stageName: string;
  category: string;
  gateRule: string;
  commonMistake: string;
  howToAvoid: string;
  totalScans: number;
  passRate: number;
  avgDurationSeconds: number;
  beforeCount: number;
  afterCount: number;
  criticalResolved: number;
}

/**
 * CVSS scoring metadata for NVD CVE enrichment (B2 / M4).
 */
export interface CvssInfo {
  score?: number | null;
  severity?: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE' | string | null;
  vector?: string | null;
  version?: 'V31' | 'V30' | 'V40' | 'V2' | string | null;
}

/**
 * CISA Known Exploited Vulnerability (KEV) status (B2 / M4).
 */
export interface KnownExploitedInfo {
  flag: boolean;
  added?: string | null;
  name?: string | null;
}

/**
 * Detailed NVD CVE record matching GET /api/cves/{cve_id} (B2 / M4).
 */
export interface CveDetail {
  id: string;
  published?: string | null;
  lastModified?: string | null;
  status?: string | null;
  description?: string | null;
  cvss: CvssInfo;
  cwe: string[];
  referenceCount: number;
  knownExploited: KnownExploitedInfo;
}



