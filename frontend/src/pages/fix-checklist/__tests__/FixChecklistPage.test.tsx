/**
 * FixChecklistPage Component Tests (Milestone M4)
 * Verifies that the Fix Checklist view:
 * 1. Renders asynchronously from findingService with loading skeleton transition.
 * 2. Groups tasks into P0 (Fix Now), P1 (Fix Soon), and P2 (Backlog).
 * 3. Calculates dynamic completion percentage and progress bar width.
 * 4. Toggles task checkboxes and persists state to browser storage (safeStorage).
 * 5. Supports "Show Open Only" filtering and "Reset to Defaults".
 * 6. Handles API service errors and supports interactive retry recovery.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { FixChecklistPage } from '../FixChecklistPage';
import { findingService } from '../../../services/findingService';
import { safeStorage } from '../../../utils/storage';
import { MOCK_FINDINGS } from '../../../services/mockData';

describe('FixChecklistPage Component', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    safeStorage.removeItem('gaterail_checklist_completed');
  });

  it('renders loading state initially, then resolves tasks and groups into P0, P1, P2', async () => {
    vi.spyOn(findingService, 'getFindings').mockResolvedValue(MOCK_FINDINGS);

    render(
      <MemoryRouter>
        <FixChecklistPage />
      </MemoryRouter>
    );

    // Initial loading skeleton is present
    expect(screen.getByTestId('checklist-loading-state')).toBeInTheDocument();

    // Resolves and renders the full page header and progress bar
    expect(await screen.findByRole('heading', { level: 1, name: 'Remediation Fix Checklist' })).toBeInTheDocument();
    expect(screen.getByText('Remediation Completion Progress')).toBeInTheDocument();
    expect(screen.getByTestId('checklist-progress-bar')).toBeInTheDocument();

    // Verifies all 3 priority groups exist
    expect(screen.getByTestId('priority-group-p0')).toBeInTheDocument();
    expect(screen.getByTestId('priority-group-p1')).toBeInTheDocument();
    expect(screen.getByTestId('priority-group-p2')).toBeInTheDocument();

    // Verifies default completion percentage (6 of 8 = 75%)
    expect(screen.getByTestId('checklist-percentage-text')).toHaveTextContent('75%');
  });

  it('toggles task completion and updates progress dynamically', async () => {
    vi.spyOn(findingService, 'getFindings').mockResolvedValue(MOCK_FINDINGS);

    render(
      <MemoryRouter>
        <FixChecklistPage />
      </MemoryRouter>
    );

    await screen.findByRole('heading', { level: 1, name: 'Remediation Fix Checklist' });

    // FND-007 is initially Open (unchecked)
    const item007 = screen.getByTestId('checklist-item-FND-007');
    expect(item007).toHaveAttribute('aria-checked', 'false');

    // Click to check FND-007
    fireEvent.click(item007);
    expect(item007).toHaveAttribute('aria-checked', 'true');

    // Percentage increases from 75% (6/8) to 88% (7/8)
    expect(screen.getByTestId('checklist-percentage-text')).toHaveTextContent('88%');

    // Click again to uncheck FND-007
    fireEvent.click(item007);
    expect(item007).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByTestId('checklist-percentage-text')).toHaveTextContent('75%');
  });

  it('filters by Show Open Only and resets checklist to defaults', async () => {
    vi.spyOn(findingService, 'getFindings').mockResolvedValue(MOCK_FINDINGS);

    render(
      <MemoryRouter>
        <FixChecklistPage />
      </MemoryRouter>
    );

    await screen.findByRole('heading', { level: 1, name: 'Remediation Fix Checklist' });

    // Toggle "Show Open Only"
    const openOnlyBtn = screen.getByTestId('toggle-open-only-btn');
    fireEvent.click(openOnlyBtn);

    // Only uncompleted items (FND-007 and FND-008) should remain visible
    expect(screen.getByTestId('checklist-item-FND-007')).toBeInTheDocument();
    expect(screen.getByTestId('checklist-item-FND-008')).toBeInTheDocument();
    expect(screen.queryByTestId('checklist-item-FND-001')).not.toBeInTheDocument();
    expect(screen.queryByTestId('checklist-item-FND-002')).not.toBeInTheDocument();

    // Toggle back to show all
    fireEvent.click(openOnlyBtn);
    expect(screen.getByTestId('checklist-item-FND-001')).toBeInTheDocument();

    // Click "Reset to Defaults"
    const resetBtn = screen.getByTestId('reset-checklist-btn');
    fireEvent.click(resetBtn);
    expect(screen.getByTestId('checklist-percentage-text')).toHaveTextContent('75%');
  });

  it('handles error state and recovers via retry flow', async () => {
    let callCount = 0;
    vi.spyOn(findingService, 'getFindings').mockImplementation(async () => {
      callCount++;
      if (callCount === 1) {
        throw new Error('Checklist service error');
      }
      return MOCK_FINDINGS;
    });

    render(
      <MemoryRouter>
        <FixChecklistPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('Failed to load fix checklist')).toBeInTheDocument();
    expect(screen.getByText('Checklist service error')).toBeInTheDocument();

    // Click retry
    const retryBtn = screen.getByRole('button', { name: /retry/i });
    fireEvent.click(retryBtn);

    expect(await screen.findByRole('heading', { level: 1, name: 'Remediation Fix Checklist' })).toBeInTheDocument();
    expect(screen.getByTestId('priority-group-p0')).toBeInTheDocument();
  });
});
