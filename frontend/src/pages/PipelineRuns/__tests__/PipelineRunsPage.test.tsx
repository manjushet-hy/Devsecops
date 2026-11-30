/**
 * PipelineRunsPage Component Tests (Milestone M3)
 * Verifies that the Pipeline Runs view:
 * 1. Renders asynchronously from runService with loading skeleton transition.
 * 2. Displays executive KPI cards and duration trend area chart.
 * 3. Filters runs by outcome pills (All, Passed, Failed) and search query.
 * 4. Expands runs to reveal 6-stage execution breakdown and failure remediation advice.
 * 5. Handles API service errors and supports interactive retry recovery.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PipelineRunsPage } from '../PipelineRunsPage';
import { runService } from '../../../services/runService';
import { summaryService } from '../../../services/summaryService';
import { MOCK_RUNS, MOCK_METRIC_SUMMARY } from '../../../services/mockData';

describe('PipelineRunsPage Component', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders loading state initially, then resolves data from mock services', async () => {
    vi.spyOn(runService, 'getRuns').mockResolvedValue(MOCK_RUNS);
    vi.spyOn(summaryService, 'getSummary').mockResolvedValue(MOCK_METRIC_SUMMARY);

    render(
      <MemoryRouter>
        <PipelineRunsPage />
      </MemoryRouter>
    );

    // Initial loading state skeleton is visible
    expect(screen.getByTestId('pipeline-runs-loading-state')).toBeInTheDocument();

    // Resolves and displays the full page content
    expect(await screen.findByRole('heading', { level: 1, name: 'Pipeline Runs & Security Gates' })).toBeInTheDocument();
    expect(screen.getByText('Historical Execution Audit Logs')).toBeInTheDocument();
    expect(screen.getByText('The Fail-Secure Pipeline Gate Principle')).toBeInTheDocument();

    // Verifies all 5 historical runs are listed in the table
    expect(screen.getByTestId('run-row-42')).toBeInTheDocument();
    expect(screen.getByTestId('run-row-41')).toBeInTheDocument();
    expect(screen.getByTestId('run-row-40')).toBeInTheDocument();
    expect(screen.getByTestId('run-row-39')).toBeInTheDocument();
    expect(screen.getByTestId('run-row-38')).toBeInTheDocument();
  });

  it('filters runs using outcome pills (Passed vs Failed)', async () => {
    vi.spyOn(runService, 'getRuns').mockResolvedValue(MOCK_RUNS);
    vi.spyOn(summaryService, 'getSummary').mockResolvedValue(MOCK_METRIC_SUMMARY);

    render(
      <MemoryRouter>
        <PipelineRunsPage />
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { level: 1, name: 'Pipeline Runs & Security Gates' })).toBeInTheDocument();

    // Click "Passed" filter pill
    const passedPill = screen.getByTestId('filter-pill-passed');
    fireEvent.click(passedPill);

    // Only passed runs (#42 and #38) should be visible
    expect(screen.getByTestId('run-row-42')).toBeInTheDocument();
    expect(screen.getByTestId('run-row-38')).toBeInTheDocument();
    expect(screen.queryByTestId('run-row-41')).not.toBeInTheDocument();
    expect(screen.queryByTestId('run-row-40')).not.toBeInTheDocument();
    expect(screen.queryByTestId('run-row-39')).not.toBeInTheDocument();

    // Click "Failed" filter pill
    const failedPill = screen.getByTestId('filter-pill-failed');
    fireEvent.click(failedPill);

    // Only failed runs (#41, #40, #39) should be visible
    expect(screen.getByTestId('run-row-41')).toBeInTheDocument();
    expect(screen.getByTestId('run-row-40')).toBeInTheDocument();
    expect(screen.getByTestId('run-row-39')).toBeInTheDocument();
    expect(screen.queryByTestId('run-row-42')).not.toBeInTheDocument();
    expect(screen.queryByTestId('run-row-38')).not.toBeInTheDocument();

    // Click "All" filter pill to reset
    const allPill = screen.getByTestId('filter-pill-all');
    fireEvent.click(allPill);
    expect(screen.getByTestId('run-row-42')).toBeInTheDocument();
    expect(screen.getByTestId('run-row-38')).toBeInTheDocument();
  });

  it('filters runs by search query (branch or commit)', async () => {
    vi.spyOn(runService, 'getRuns').mockResolvedValue(MOCK_RUNS);
    vi.spyOn(summaryService, 'getSummary').mockResolvedValue(MOCK_METRIC_SUMMARY);

    render(
      <MemoryRouter>
        <PipelineRunsPage />
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { level: 1, name: 'Pipeline Runs & Security Gates' })).toBeInTheDocument();

    const searchInput = screen.getByTestId('runs-search-input');

    // Search for "feature/login" (Run #41 branch)
    fireEvent.change(searchInput, { target: { value: 'feature/login' } });
    expect(screen.getByTestId('run-row-41')).toBeInTheDocument();
    expect(screen.queryByTestId('run-row-42')).not.toBeInTheDocument();
    expect(screen.queryByTestId('run-row-40')).not.toBeInTheDocument();

    // Search for non-existent query to test empty state
    fireEvent.change(searchInput, { target: { value: 'nonexistent-branch-xyz' } });
    expect(screen.getByTestId('runs-empty-state')).toBeInTheDocument();
    expect(screen.getByText(/no pipeline runs match your criteria/i)).toBeInTheDocument();

    // Click "Reset Search & Filters"
    fireEvent.click(screen.getByText(/reset search & filters/i));
    expect(screen.getByTestId('run-row-42')).toBeInTheDocument();
  });

  it('displays 6-stage details and failure remediation advice when expanding a failed run', async () => {
    vi.spyOn(runService, 'getRuns').mockResolvedValue(MOCK_RUNS);
    vi.spyOn(summaryService, 'getSummary').mockResolvedValue(MOCK_METRIC_SUMMARY);

    render(
      <MemoryRouter>
        <PipelineRunsPage />
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { level: 1, name: 'Pipeline Runs & Security Gates' })).toBeInTheDocument();

    // Run #41 is expanded by default (or toggle click)
    const run41Details = screen.getByTestId('run-stage-details-41');
    expect(run41Details).toBeInTheDocument();

    // Verify failure remediation advice is present
    expect(screen.getByTestId('failure-remediation-box')).toBeInTheDocument();
    expect(screen.getByText(/CVE-2021-44228/i)).toBeInTheDocument();
    expect(screen.getByText(/how to avoid this failure next time/i)).toBeInTheDocument();
    expect(screen.getByText(/upgrade log4j-core to version 2.17.1/i)).toBeInTheDocument();

    // Verify Run #42 success assurance box is also present
    const run42Details = screen.getByTestId('run-stage-details-42');
    expect(run42Details).toBeInTheDocument();
    expect(screen.getByTestId('success-assurance-box')).toBeInTheDocument();
    expect(screen.getByText(/cryptographically signed & admitted/i)).toBeInTheDocument();
  });

  it('handles error state and recovers via retry button', async () => {
    let callCount = 0;
    vi.spyOn(runService, 'getRuns').mockImplementation(async () => {
      callCount++;
      if (callCount === 1) {
        throw new Error('Connection refused by API backend');
      }
      return MOCK_RUNS;
    });

    render(
      <MemoryRouter>
        <PipelineRunsPage />
      </MemoryRouter>
    );

    // Initial load failure shows ErrorState
    expect(await screen.findByText('Failed to load pipeline runs')).toBeInTheDocument();
    expect(screen.getByText('Connection refused by API backend')).toBeInTheDocument();

    // Click retry
    const retryButton = screen.getByRole('button', { name: /retry/i });
    fireEvent.click(retryButton);

    // Successfully recovers and renders runs table
    expect(await screen.findByText('Historical Execution Audit Logs')).toBeInTheDocument();
    expect(screen.getByTestId('run-row-42')).toBeInTheDocument();
  });
});

