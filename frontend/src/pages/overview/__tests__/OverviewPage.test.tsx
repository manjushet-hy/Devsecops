/**
 * OverviewPage Component Tests
 * Verifies that the GateRail Overview view:
 * 1. Renders from mock services asynchronously (KPI cards, Gate Rail, Scrubber, Lessons Table).
 * 2. Displays the error state when the service rejects, and executes the retry flow on button click.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { OverviewPage } from '../OverviewPage';
import { summaryService } from '../../../services/summaryService';
import { runService } from '../../../services/runService';
import { MOCK_METRIC_SUMMARY, MOCK_RUNS } from '../../../services/mockData';

describe('OverviewPage Component', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders loading state initially, then resolves data from mock services', async () => {
    vi.spyOn(summaryService, 'getSummary').mockResolvedValue(MOCK_METRIC_SUMMARY);
    vi.spyOn(runService, 'getRuns').mockResolvedValue(MOCK_RUNS);

    render(
      <MemoryRouter>
        <OverviewPage />
      </MemoryRouter>
    );

    // Initial loading skeleton is present
    expect(screen.getByTestId('overview-loading-state')).toBeInTheDocument();

    // Resolves and displays content
    expect(await screen.findByText(/tracked issues eliminated/i)).toBeInTheDocument();
    expect(screen.getByTestId('scrubber-headline')).toBeInTheDocument();
    expect(screen.getByText('Before and after')).toBeInTheDocument();
    expect(screen.getByText('Gate rail')).toBeInTheDocument();
    expect(screen.getByText('Lessons from the Results')).toBeInTheDocument();
    expect(screen.getAllByText('Critical CVEs')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Pipeline Runs')[0]).toBeInTheDocument();
  });

  it('handles error states and recovers via the retry flow', async () => {
    let callCount = 0;
    vi.spyOn(summaryService, 'getSummary').mockImplementation(async () => {
      callCount++;
      if (callCount === 1) {
        throw new Error('Backend service connection timed out');
      }
      return MOCK_METRIC_SUMMARY;
    });
    vi.spyOn(runService, 'getRuns').mockResolvedValue(MOCK_RUNS);

    render(
      <MemoryRouter>
        <OverviewPage />
      </MemoryRouter>
    );

    // Error alert is rendered
    expect(
      await screen.findByText('Failed to Load Dashboard Overview')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Backend service connection timed out')
    ).toBeInTheDocument();

    // Trigger retry
    const retryButton = screen.getByRole('button', { name: /retry request/i });
    expect(retryButton).toBeInTheDocument();
    fireEvent.click(retryButton);

    // Data resolves successfully on second call
    expect(await screen.findByText(/tracked issues eliminated/i)).toBeInTheDocument();
    expect(screen.getByTestId('scrubber-headline')).toBeInTheDocument();
    expect(screen.queryByText('Failed to Load Dashboard Overview')).not.toBeInTheDocument();
  });

  it('allows expanding viva defense insights in the lessons table', async () => {
    vi.spyOn(summaryService, 'getSummary').mockResolvedValue(MOCK_METRIC_SUMMARY);
    vi.spyOn(runService, 'getRuns').mockResolvedValue(MOCK_RUNS);

    render(
      <MemoryRouter>
        <OverviewPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Lessons from the Results')).toBeInTheDocument();
    });

    const vivaButtons = screen.getAllByRole('button', { name: /viva defense tip/i });
    expect(vivaButtons.length).toBeGreaterThan(0);

    // Click the first viva tip
    fireEvent.click(vivaButtons[0]);
    expect(screen.getByText(/how to explain and defend in your viva:/i)).toBeInTheDocument();
  });
});
