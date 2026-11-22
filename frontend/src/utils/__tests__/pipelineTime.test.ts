/**
 * Unit Tests for Pipeline Duration Calculation Utilities
 * Verifies exact arithmetic for baseline, added overhead, and hardened run timings.
 */

import { describe, it, expect } from 'vitest';
import {
  calculateAddedPipelineTime,
  calculateTotalRunTime,
  formatDuration,
  derivePipelineTimingSummary,
} from '../pipelineTime';

describe('pipelineTime Pure Utilities', () => {
  const STAGES = [
    { name: 'Gitleaks', durationSeconds: 12 },
    { name: 'SonarCloud + Checkov', durationSeconds: 65 },
    { name: 'Docker build + Trivy', durationSeconds: 100 },
    { name: 'Cosign + ECR push', durationSeconds: 22 },
    { name: 'Kyverno admission', durationSeconds: 4 },
    { name: 'ZAP scan', durationSeconds: 190 },
  ];
  const BASELINE = 32;

  it('calculates added security gates duration accurately (expected +393s / +6m 33s)', () => {
    const added = calculateAddedPipelineTime(STAGES);
    expect(added).toBe(393);
    expect(formatDuration(added, { prefixPlus: true })).toBe('+6m 33s');
  });

  it('calculates total hardened run duration accurately (expected 425s / 7m 05s)', () => {
    const total = calculateTotalRunTime(BASELINE, STAGES);
    expect(total).toBe(425);
    expect(formatDuration(total)).toBe('7m 05s');
  });

  it('derives the full PipelineTimingSummary object matching specification', () => {
    const summary = derivePipelineTimingSummary(BASELINE, STAGES);

    expect(summary.baselineSeconds).toBe(32);
    expect(summary.addedSeconds).toBe(393);
    expect(summary.totalSeconds).toBe(425);

    expect(summary.formattedBaseline).toBe('32s');
    expect(summary.formattedAdded).toBe('+6m 33s');
    expect(summary.formattedTotal).toBe('7m 05s');
  });

  it('formats short durations under 60 seconds correctly', () => {
    expect(formatDuration(12)).toBe('12s');
    expect(formatDuration(4, { prefixPlus: true })).toBe('+4s');
    expect(formatDuration(0)).toBe('0s');
  });
});

