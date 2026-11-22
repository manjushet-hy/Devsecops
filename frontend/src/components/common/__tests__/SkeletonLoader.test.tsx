/**
 * SkeletonLoader Component Unit Tests
 * Verifies accessible role, aria-busy state, and count rendering.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SkeletonLoader } from '../SkeletonLoader';

describe('SkeletonLoader', () => {
  it('renders with role="status" and aria-busy="true"', () => {
    render(<SkeletonLoader count={3} />);
    const statusElem = screen.getByRole('status');
    expect(statusElem).toBeInTheDocument();
    expect(statusElem).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText(/loading content/i)).toBeInTheDocument();
  });

  it('renders the requested count of shimmer placeholders', () => {
    const { container } = render(<SkeletonLoader count={4} className="h-6" />);
    const bars = container.querySelectorAll('.bg-slate-200\\/75');
    expect(bars.length).toBe(4);
  });
});

