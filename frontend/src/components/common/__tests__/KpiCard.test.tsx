/**
 * KpiCard Component Tests
 * Verifies that the KPI card renders label, large tabular figure, tool origin,
 * and outcome chip for resolved security metrics (never a severity badge).
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { KpiCard } from '../KpiCard';

describe('KpiCard', () => {
  it('renders metric label, figure, and tool origin', () => {
    render(
      <KpiCard
        label="Critical CVEs"
        figure={0}
        previousFigure={12}
        tool="Trivy"
        definition="Critical vulnerabilities"
        outcome="Resolved"
      />
    );

    expect(screen.getByText('Critical CVEs')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.getByText('Trivy')).toBeInTheDocument();
    expect(screen.getByText('Resolved')).toBeInTheDocument();
  });
});

