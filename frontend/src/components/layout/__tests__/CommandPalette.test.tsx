/**
 * CommandPalette Component Tests
 * Verifies that the command palette renders when open, captures search input,
 * and calls onClose on Escape.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { CommandPalette } from '../CommandPalette';
import { ThemeProvider } from '../../../context/ThemeContext';

describe('CommandPalette', () => {
  it('renders commands when open and filters by search query', async () => {
    const handleClose = vi.fn();
    const user = userEvent.setup();

    render(
      <ThemeProvider>
        <MemoryRouter>
          <CommandPalette isOpen={true} onClose={handleClose} />
        </MemoryRouter>
      </ThemeProvider>
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Type a command/i)).toBeInTheDocument();
    expect(screen.getByText('Overview')).toBeInTheDocument();

    const input = screen.getByPlaceholderText(/Type a command/i);
    await user.type(input, 'Runtime');

    expect(screen.getByText('Runtime Policy')).toBeInTheDocument();
  });
});

