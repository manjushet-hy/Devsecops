/**
 * SampleDataBadge Component Tests
 * Verifies that the sample data indicator is properly rendered with appropriate status role.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SampleDataBadge } from '../SampleDataBadge';

describe('SampleDataBadge', () => {
  it('renders with "Sample data" text and accessible status role', () => {
    render(<SampleDataBadge />);
    const badge = screen.getByRole('status');
    expect(badge).toBeInTheDocument();
    expect(screen.getByText('Sample data')).toBeInTheDocument();
  });
});

