/**
 * PipelineDurationChart Component Unit Tests
 * Verifies chart rendering, filter toggling (All, Passed, Failed), and accessible table output.
 */

import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PipelineDurationChart } from '../PipelineDurationChart';
import { MOCK_RUNS } from '../../../services/mockData';

describe('PipelineDurationChart', () => {
  it('renders the chart and filter toggle buttons with correct counts', () => {
    render(<PipelineDurationChart runs={MOCK_RUNS} />);

    expect(screen.getByRole('button', { name: /all \(5\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /passed \(2\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /failed \(3\)/i })).toBeInTheDocument();
    expect(screen.getByTestId('pipeline-duration-chart')).toBeInTheDocument();
  });

  it('updates table rows when toggling between passed and failed filters', () => {
    render(<PipelineDurationChart runs={MOCK_RUNS} />);

    // Initially all 5 runs are in the accessible table
    expect(screen.getAllByRole('row')).toHaveLength(6); // 1 header + 5 rows

    // Click Passed filter
    const passedBtn = screen.getByRole('button', { name: /passed/i });
    fireEvent.click(passedBtn);
    expect(screen.getAllByRole('row')).toHaveLength(3); // 1 header + 2 passed rows

    // Click Failed filter
    const failedBtn = screen.getByRole('button', { name: /failed/i });
    fireEvent.click(failedBtn);
    expect(screen.getAllByRole('row')).toHaveLength(4); // 1 header + 3 failed rows
  });

  it('includes accessible screen reader table and summary text', () => {
    render(<PipelineDurationChart runs={MOCK_RUNS} />);
    expect(screen.getByText(/pipeline run duration and execution outcomes/i)).toBeInTheDocument();
    expect(screen.getByText(/trending from 32s for baseline run #38 up to 7m 05s/i)).toBeInTheDocument();
  });
});

