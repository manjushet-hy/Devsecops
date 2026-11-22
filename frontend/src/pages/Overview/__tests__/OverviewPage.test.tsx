/**
 * OverviewPage Component Tests
 * Verifies that the Mission Control Overview view mounts the dynamic scrubber and gate rail.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { OverviewPage } from '../OverviewPage';

describe('OverviewPage', () => {
  it('renders the Mission Control headline and signature interaction sections', () => {
    render(<OverviewPage />);
    expect(
      screen.getByText(/tracked issues eliminated/i)
    ).toBeInTheDocument();
    expect(screen.getByText('Before and after')).toBeInTheDocument();
    expect(screen.getByText('Gate rail')).toBeInTheDocument();
  });
});
