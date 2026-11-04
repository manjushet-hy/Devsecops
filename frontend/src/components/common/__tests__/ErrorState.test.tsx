/**
 * ErrorState Component Tests
 * Verifies that the error alert renders messaging and correctly fires the onRetry callback.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorState } from '../ErrorState';

describe('ErrorState', () => {
  it('renders default error message', () => {
    render(<ErrorState />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(
      screen.getByText(/Failed to load security pipeline data/i)
    ).toBeInTheDocument();
  });

  it('renders custom error message and triggers onRetry when clicked', async () => {
    const handleRetry = vi.fn();
    const user = userEvent.setup();

    render(
      <ErrorState message="API connection timeout" onRetry={handleRetry} />
    );

    expect(screen.getByText('API connection timeout')).toBeInTheDocument();
    const retryButton = screen.getByRole('button', { name: /retry/i });
    expect(retryButton).toBeInTheDocument();

    await user.click(retryButton);
    expect(handleRetry).toHaveBeenCalledTimes(1);
  });
});

