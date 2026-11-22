/**
 * Pipeline Duration Calculation Utilities
 * Pure functions deriving security overhead and total pipeline execution durations.
 * Baseline run: 32s (no gates)
 * Gates overhead: +6m 33s (+393s)
 * Hardened production release (#42): 7m 05s (425s)
 */

import { PipelineTimingSummary, Stage } from '../types/models';

/**
 * Calculates the total additional runtime introduced by security gates.
 */
export function calculateAddedPipelineTime(stages: Array<Pick<Stage, 'durationSeconds'>>): number {
  return stages.reduce((total, stage) => total + stage.durationSeconds, 0);
}

/**
 * Calculates the overall execution time for a hardened pipeline run.
 */
export function calculateTotalRunTime(
  baselineSeconds: number,
  stages: Array<Pick<Stage, 'durationSeconds'>>
): number {
  return baselineSeconds + calculateAddedPipelineTime(stages);
}

/**
 * Formats a duration in seconds into a human-readable string:
 * - 32s -> "32s"
 * - 393s (with prefixPlus: true) -> "+6m 33s"
 * - 425s -> "7m 05s"
 */
export function formatDuration(
  seconds: number,
  options: { prefixPlus?: boolean } = {}
): string {
  const prefix = options.prefixPlus ? '+' : '';
  if (seconds < 60) {
    return `${prefix}${seconds}s`;
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  const paddedSeconds = remainingSeconds.toString().padStart(2, '0');

  return `${prefix}${minutes}m ${paddedSeconds}s`;
}

/**
 * Derives the complete timing contract from stage durations and baseline.
 */
export function derivePipelineTimingSummary(
  baselineSeconds: number,
  stages: Array<Pick<Stage, 'durationSeconds'>>
): PipelineTimingSummary {
  const addedSeconds = calculateAddedPipelineTime(stages);
  const totalSeconds = baselineSeconds + addedSeconds;

  return {
    baselineSeconds,
    addedSeconds,
    totalSeconds,
    formattedBaseline: formatDuration(baselineSeconds),
    formattedAdded: formatDuration(addedSeconds, { prefixPlus: true }),
    formattedTotal: formatDuration(totalSeconds),
  };
}

