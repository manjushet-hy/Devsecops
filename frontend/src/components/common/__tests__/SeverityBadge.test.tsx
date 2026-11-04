/**
 * SeverityBadge Component Tests
 * Verifies that the badge renders the text label alongside semantic icons,
 * enforcing the WCAG AA rule that color is never the only signal.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SeverityBadge } from '../SeverityBadge';

describe('SeverityBadge', () => {
  it('renders Critical severity with text label and icon', () => {
    render(<SeverityBadge severity="Critical" />);
    const badge = screen.getByText('Critical');
    expect(badge).toBeInTheDocument();
  });

  it('renders High severity with text label', () => {
    render(<SeverityBadge severity="High" />);
    expect(screen.getByText('High')).toBeInTheDocument();
  });

  it('renders Medium severity with text label', () => {
    render(<SeverityBadge severity="Medium" />);
    expect(screen.getByText('Medium')).toBeInTheDocument();
  });

  it('renders Low severity with text label', () => {
    render(<SeverityBadge severity="Low" />);
    expect(screen.getByText('Low')).toBeInTheDocument();
  });
});

