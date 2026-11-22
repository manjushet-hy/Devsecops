/**
 * OverviewPage Component Tests
 * Verifies that the Mission Control Overview view mounts the dynamic scrubber and gate rail.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { OverviewPage } from '../OverviewPage';

describe('OverviewPage', () => {
  it('renders the GateRail headline, KPI cards, and signature interaction sections', () => {
    render(
      <MemoryRouter>
        <OverviewPage />
      </MemoryRouter>
    );
    expect(
      screen.getByText(/tracked issues eliminated/i)
    ).toBeInTheDocument();
    expect(screen.getByText('Before and after')).toBeInTheDocument();
    expect(screen.getByText('Gate rail')).toBeInTheDocument();
    expect(screen.getAllByText('Critical CVEs')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Pipeline Runs')[0]).toBeInTheDocument();
  });
});
