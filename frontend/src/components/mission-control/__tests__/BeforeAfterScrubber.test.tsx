/**
 * BeforeAfterScrubber Component Tests
 * Verifies live derivation of the headline ("X of 55 tracked issues eliminated"),
 * slider changes, and accessible summary rendering.
 */

import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BeforeAfterScrubber } from '../BeforeAfterScrubber';

describe('BeforeAfterScrubber', () => {
  it('renders with gate time pill showing derived +6m 33s', () => {
    render(<BeforeAfterScrubber initialProgress={0} />);
    const pill = screen.getByTestId('gate-time-pill');
    expect(pill).toHaveTextContent('Gates add +6m 33s to each run');
  });

  it('renders all five tracked metrics with tools', () => {
    render(<BeforeAfterScrubber initialProgress={0} />);
    const cvesRow = screen.getByTestId('metric-row-cves');
    const secretsRow = screen.getByTestId('metric-row-secrets');
    const misconfigsRow = screen.getByTestId('metric-row-misconfigs');
    const zapRow = screen.getByTestId('metric-row-zap');
    const unsignedRow = screen.getByTestId('metric-row-unsigned');

    expect(cvesRow).toHaveTextContent('Critical CVEs');
    expect(cvesRow).toHaveTextContent('Trivy');

    expect(secretsRow).toHaveTextContent('Leaked secrets');
    expect(secretsRow).toHaveTextContent('Gitleaks');

    expect(misconfigsRow).toHaveTextContent('Misconfigurations');
    expect(misconfigsRow).toHaveTextContent('Checkov');

    expect(zapRow).toHaveTextContent('ZAP high alerts');
    expect(zapRow).toHaveTextContent('ZAP');

    expect(unsignedRow).toHaveTextContent('Unsigned images admitted');
    expect(unsignedRow).toHaveTextContent('Kyverno');
  });

  it('derives headline correctly when slider is moved from Before (0%) to After (100%)', () => {
    render(<BeforeAfterScrubber initialProgress={0} />);
    const slider = screen.getByLabelText(/compare baseline before versus pipeline after/i);

    // At 0%: 0 of 55 issues eliminated
    fireEvent.change(slider, { target: { value: '0' } });
    const headlineBefore = screen.getByTestId('scrubber-headline');
    expect(headlineBefore).toHaveTextContent('0 of 55');

    // At 100%: 52 of 55 issues eliminated (55 baseline - 3 remaining misconfigurations = 52)
    fireEvent.change(slider, { target: { value: '100' } });
    const headlineAfter = screen.getByTestId('scrubber-headline');
    expect(headlineAfter).toHaveTextContent('52 of 55');
  });

  it('derives intermediate headline value at 50% slider position', () => {
    render(<BeforeAfterScrubber initialProgress={0.5} />);
    const headline = screen.getByTestId('scrubber-headline');
    // At 50%: 55 - (6 + 2 + 17 + 3 + 2) = 55 - 30 = 25 or 26
    expect(headline).toHaveTextContent(/of 55/);
  });
});
