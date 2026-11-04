/**
 * OverviewPage Component Tests
 * Verifies that the initial overview view renders the page title and preview cards.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { OverviewPage } from '../OverviewPage';

describe('OverviewPage', () => {
  it('renders the executive overview title and metric preview cards', () => {
    render(<OverviewPage />);
    expect(screen.getByText('Executive Security Overview')).toBeInTheDocument();
    expect(screen.getByText('Critical CVEs')).toBeInTheDocument();
    expect(screen.getByText('Leaked Secrets')).toBeInTheDocument();
    expect(screen.getByText('Latest Run Status')).toBeInTheDocument();
  });
});

