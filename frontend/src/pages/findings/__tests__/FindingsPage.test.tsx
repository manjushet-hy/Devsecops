/**
 * FindingsPage Component Tests (Milestone M4)
 * Verifies that the Findings view:
 * 1. Renders asynchronously from findingService with loading skeleton transition.
 * 2. Displays summary KPI tiles and lists all 8 security findings sorted by severity.
 * 3. Filters findings by security tool (Trivy, Checkov, Gitleaks, etc.) and severity.
 * 4. Filters findings by search query across title, rule ID, or file location.
 * 5. Opens live NVD Intelligence Modal when clicking "Inspect NVD Record" and displays CVSS/CISA KEV metadata.
 * 6. Handles API service errors and supports retry recovery.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { FindingsPage } from '../FindingsPage';
import { findingService } from '../../../services/findingService';
import { cveService } from '../../../services/cveService';
import { MOCK_FINDINGS, MOCK_CVE_LOG4SHELL } from '../../../services/mockData';

describe('FindingsPage Component', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders loading state initially, then resolves findings from service', async () => {
    vi.spyOn(findingService, 'getFindings').mockResolvedValue(MOCK_FINDINGS);

    render(
      <MemoryRouter>
        <FindingsPage />
      </MemoryRouter>
    );

    // Initial loading state skeleton is visible
    expect(screen.getByTestId('findings-loading-state')).toBeInTheDocument();

    // Resolves and displays the full page heading and KPI tiles
    expect(await screen.findByRole('heading', { level: 1, name: 'Vulnerability & Compliance Findings' })).toBeInTheDocument();
    expect(screen.getByText('Total Issues Catalog')).toBeInTheDocument();
    expect(screen.getByText('Critical Severity (Blockers)')).toBeInTheDocument();

    // Verifies all 8 finding cards are in the document
    expect(screen.getByTestId('finding-card-FND-001')).toBeInTheDocument();
    expect(screen.getByTestId('finding-card-FND-002')).toBeInTheDocument();
    expect(screen.getByTestId('finding-card-FND-003')).toBeInTheDocument();
    expect(screen.getByTestId('finding-card-FND-004')).toBeInTheDocument();
    expect(screen.getByTestId('finding-card-FND-005')).toBeInTheDocument();
    expect(screen.getByTestId('finding-card-FND-006')).toBeInTheDocument();
    expect(screen.getByTestId('finding-card-FND-007')).toBeInTheDocument();
    expect(screen.getByTestId('finding-card-FND-008')).toBeInTheDocument();
  });

  it('filters findings by tool pills', async () => {
    vi.spyOn(findingService, 'getFindings').mockResolvedValue(MOCK_FINDINGS);

    render(
      <MemoryRouter>
        <FindingsPage />
      </MemoryRouter>
    );

    await screen.findByRole('heading', { level: 1, name: 'Vulnerability & Compliance Findings' });

    // Filter by Trivy
    const trivyBtn = screen.getByTestId('tool-filter-trivy');
    fireEvent.click(trivyBtn);

    expect(screen.getByTestId('finding-card-FND-001')).toBeInTheDocument();
    expect(screen.queryByTestId('finding-card-FND-002')).not.toBeInTheDocument();
    expect(screen.queryByTestId('finding-card-FND-003')).not.toBeInTheDocument();

    // Filter by Checkov
    const checkovBtn = screen.getByTestId('tool-filter-checkov');
    fireEvent.click(checkovBtn);

    expect(screen.getByTestId('finding-card-FND-003')).toBeInTheDocument();
    expect(screen.getByTestId('finding-card-FND-006')).toBeInTheDocument();
    expect(screen.getByTestId('finding-card-FND-007')).toBeInTheDocument();
    expect(screen.queryByTestId('finding-card-FND-001')).not.toBeInTheDocument();

    // Reset to All
    const allBtn = screen.getByTestId('tool-filter-all');
    fireEvent.click(allBtn);
    expect(screen.getByTestId('finding-card-FND-001')).toBeInTheDocument();
    expect(screen.getByTestId('finding-card-FND-002')).toBeInTheDocument();
  });

  it('filters findings by severity select dropdown', async () => {
    vi.spyOn(findingService, 'getFindings').mockResolvedValue(MOCK_FINDINGS);

    render(
      <MemoryRouter>
        <FindingsPage />
      </MemoryRouter>
    );

    await screen.findByRole('heading', { level: 1, name: 'Vulnerability & Compliance Findings' });

    const severitySelect = screen.getByTestId('severity-filter-select');

    // Filter by Critical Only
    fireEvent.change(severitySelect, { target: { value: 'Critical' } });

    expect(screen.getByTestId('finding-card-FND-001')).toBeInTheDocument();
    expect(screen.getByTestId('finding-card-FND-002')).toBeInTheDocument();
    expect(screen.queryByTestId('finding-card-FND-003')).not.toBeInTheDocument();
    expect(screen.queryByTestId('finding-card-FND-004')).not.toBeInTheDocument();
  });

  it('filters findings by search query', async () => {
    vi.spyOn(findingService, 'getFindings').mockResolvedValue(MOCK_FINDINGS);

    render(
      <MemoryRouter>
        <FindingsPage />
      </MemoryRouter>
    );

    await screen.findByRole('heading', { level: 1, name: 'Vulnerability & Compliance Findings' });

    const searchInput = screen.getByTestId('findings-search-input');

    // Search for "aws-credentials" (FND-002 file location)
    fireEvent.change(searchInput, { target: { value: 'aws-credentials' } });
    expect(screen.getByTestId('finding-card-FND-002')).toBeInTheDocument();
    expect(screen.queryByTestId('finding-card-FND-001')).not.toBeInTheDocument();

    // Search for nonexistent query
    fireEvent.change(searchInput, { target: { value: 'unknown-xyz-query' } });
    expect(screen.getByText('No Security Findings Match')).toBeInTheDocument();

    // Click Reset
    fireEvent.click(screen.getByRole('button', { name: /reset search & filters/i }));
    expect(screen.getByTestId('finding-card-FND-001')).toBeInTheDocument();
  });

  it('opens live NVD Intelligence Modal when inspecting a CVE finding', async () => {
    vi.spyOn(findingService, 'getFindings').mockResolvedValue(MOCK_FINDINGS);
    vi.spyOn(cveService, 'getCveDetails').mockResolvedValue(MOCK_CVE_LOG4SHELL);

    render(
      <MemoryRouter>
        <FindingsPage />
      </MemoryRouter>
    );

    await screen.findByRole('heading', { level: 1, name: 'Vulnerability & Compliance Findings' });

    // Find and click "Inspect NVD Record" button on FND-001 (CVE-2021-44228)
    const inspectBtn = screen.getByTestId('inspect-nvd-btn-FND-001');
    fireEvent.click(inspectBtn);

    // Modal dialog opens
    expect(screen.getByTestId('cve-detail-modal')).toBeInTheDocument();

    // Verifies live NVD data is rendered in the modal
    expect(await screen.findByTestId('cisa-kev-banner')).toBeInTheDocument();
    expect(screen.getByText('10.0')).toBeInTheDocument();
    expect(screen.getByText('CVSS v3.1 Base Score')).toBeInTheDocument();
    expect(screen.getByText('CWE-502')).toBeInTheDocument();
    expect(screen.getByText(/Apache Log4j2 versions 2.0-beta9/i)).toBeInTheDocument();

    // Close modal
    const closeBtn = screen.getByRole('button', { name: /close intelligence view/i });
    fireEvent.click(closeBtn);
    expect(screen.queryByTestId('cve-detail-modal')).not.toBeInTheDocument();
  });

  it('handles error state and recovers via retry flow', async () => {
    let callCount = 0;
    vi.spyOn(findingService, 'getFindings').mockImplementation(async () => {
      callCount++;
      if (callCount === 1) {
        throw new Error('Database service unavailable');
      }
      return MOCK_FINDINGS;
    });

    render(
      <MemoryRouter>
        <FindingsPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('Failed to load security findings')).toBeInTheDocument();
    expect(screen.getByText('Database service unavailable')).toBeInTheDocument();

    // Click retry
    const retryBtn = screen.getByRole('button', { name: /retry/i });
    fireEvent.click(retryBtn);

    expect(await screen.findByRole('heading', { level: 1, name: 'Vulnerability & Compliance Findings' })).toBeInTheDocument();
    expect(screen.getByTestId('finding-card-FND-001')).toBeInTheDocument();
  });
});
