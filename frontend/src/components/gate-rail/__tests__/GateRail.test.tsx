/**
 * GateRail Component Tests
 * Verifies stage node rendering, run selection chips, and simulation sequences
 * for passed, failed, and baseline pipeline executions.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { GateRail } from '../GateRail';

describe('GateRail', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders all six pipeline gate stages and durations', () => {
    render(<GateRail />);
    expect(screen.getByText('Gitleaks')).toBeInTheDocument();
    expect(screen.getByText('SonarCloud + Checkov')).toBeInTheDocument();
    expect(screen.getByText('Docker build + Trivy')).toBeInTheDocument();
    expect(screen.getByText('Cosign + ECR push')).toBeInTheDocument();
    expect(screen.getByText('Kyverno admission')).toBeInTheDocument();
    expect(screen.getByText('ZAP scan')).toBeInTheDocument();
  });

  it('renders run chips with correct active state', () => {
    render(<GateRail />);
    const chip42 = screen.getByTestId('run-chip-42');
    const chip41 = screen.getByTestId('run-chip-41');

    expect(chip42).toHaveAttribute('aria-pressed', 'true');
    expect(chip41).toHaveAttribute('aria-pressed', 'false');
  });

  it('completes all six gates for passed run #42', async () => {
    render(<GateRail />);

    // Fast-forward simulation timers across all 6 stages
    await act(async () => {
      await vi.runAllTimersAsync();
    });

    const statusMessage = screen.getByTestId('gate-status-message');
    expect(statusMessage).toHaveTextContent(
      'All six gates passed. The image was signed and admitted.'
    );

    const runtimeCounter = screen.getByTestId('gate-runtime-counter');
    expect(runtimeCounter).toHaveTextContent('7m 05s');
  });

  it('handles failed run #41 stopping at Trivy with failed node and skipped subsequent nodes', async () => {
    render(<GateRail />);

    const chip41 = screen.getByTestId('run-chip-41');
    fireEvent.click(chip41);

    // Fast-forward timers for selected run
    await act(async () => {
      await vi.runAllTimersAsync();
    });

    const statusMessage = screen.getByTestId('gate-status-message');
    expect(statusMessage).toHaveTextContent(
      'Stopped at Trivy: a critical vulnerability was found, so no image was released.'
    );

    // Node 2 (Trivy) should have failed status indicator
    const node2 = screen.getByTestId('gate-node-2');
    expect(node2).toHaveTextContent('✕');

    // Node 3 (Cosign) should be skipped
    const node3 = screen.getByTestId('gate-node-3');
    expect(node3).toHaveClass('opacity-40');
  });

  it('handles baseline run #38 with no gates by skipping all nodes', async () => {
    render(<GateRail />);

    const chip38 = screen.getByTestId('run-chip-38');
    fireEvent.click(chip38);

    await act(async () => {
      await vi.runAllTimersAsync();
    });

    const statusMessage = screen.getByTestId('gate-status-message');
    expect(statusMessage).toHaveTextContent(
      'Baseline run with no gates, so nothing was blocked.'
    );

    // All nodes should be dimmed/skipped
    for (let i = 0; i < 6; i++) {
      const node = screen.getByTestId(`gate-node-${i}`);
      expect(node).toHaveClass('opacity-40');
    }
  });
});
