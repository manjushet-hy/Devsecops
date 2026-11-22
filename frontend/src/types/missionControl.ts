/**
 * Mission Control Pipeline & Metrics Type Definitions
 * Typed contracts for the 6-stage gate rail, pipeline runs, and before/after comparison metrics.
 */

export interface GateStage {
  id: number;
  name: string;
  tool: string;
  durationSeconds: number;
}

export interface PipelineRun {
  id: number;
  label: string;
  name: string;
  status: 'Passed' | 'Failed';
  commitHash: string;
  branch: string;
  duration: string;
  durationSeconds: number;
  failedStageIndex: number; // -1 for all passed, 0-5 for failed stage index, -2 for baseline (no gates)
  message: string;
}

export interface TrackedMetric {
  id: string;
  label: string;
  tool: string;
  before: number;
  after: number;
}

export type GateNodeStatus = 'idle' | 'running' | 'passed' | 'failed' | 'skipped';

