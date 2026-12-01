/**
 * Types & Domain Models for Pipeline Runs View (Milestone M3)
 * Defines filter states, expanded run state, and failure remediation guidance.
 */

import { Stage } from '../../types/models';

export type RunOutcomeFilter = 'all' | 'passed' | 'failed';

export interface RunRemediationAdvice {
  runId: number;
  tool: string;
  category: string;
  stageName: string;
  gateRule: string;
  rootCause: string;
  securityImpact: string;
  howToAvoid: string[];
  vivaInsight: string;
}

export type StageExecutionStatus = 'passed' | 'failed' | 'skipped' | 'bypassed';

export interface EvaluatedStage {
  stage: Stage;
  status: StageExecutionStatus;
  statusText: string;
  durationText: string;
  isFailingStage: boolean;
}

