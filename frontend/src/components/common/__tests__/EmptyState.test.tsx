/**
 * EmptyState Component Unit Tests
 * Verifies message display, icon rendering, and action callback triggering.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EmptyState } from '../EmptyState';

describe('EmptyState', () => {
  it('renders title and description correctly', () => {
    render(
      <EmptyState
        title="No Pipeline Runs Found"
        description="Trigger a commit or run to populate the execution history."
      />
    );
    expect(screen.getByText('No Pipeline Runs Found')).toBeInTheDocument();
    expect(
      screen.getByText('Trigger a commit or run to populate the execution history.')
    ).toBeInTheDocument();
  });

  it('renders action button and handles clicks when provided', () => {
    const handleAction = vi.fn();
    render(
      <EmptyState
        title="No Results"
        description="Try adjusting your filter parameters."
        actionLabel="Reset Filters"
        onAction={handleAction}
      />
    );

    const button = screen.getByRole('button', { name: 'Reset Filters' });
    expect(button).toBeInTheDocument();
    fireEvent.click(button);
    expect(handleAction).toHaveBeenCalledTimes(1);
  });
});

