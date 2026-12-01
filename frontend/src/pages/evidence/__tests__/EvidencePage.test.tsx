/**
 * Evidence Page Integration Tests (Milestone M7)
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { EvidencePage } from '../EvidencePage';
import { evidenceService } from '../../../services/evidenceService';
import { MOCK_EVIDENCE } from '../../../services/mockData';

vi.mock('../../../services/evidenceService', () => ({
  evidenceService: {
    getEvidence: vi.fn(),
    getEvidenceById: vi.fn(),
  },
}));

describe('EvidencePage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state initially, then resolves data and KPI indicators', async () => {
    vi.mocked(evidenceService.getEvidence).mockResolvedValue([...MOCK_EVIDENCE]);

    render(
      <MemoryRouter>
        <EvidencePage />
      </MemoryRouter>
    );

    // Initial loading skeleton check
    expect(screen.getByTestId('evidence-loading-state')).toBeInTheDocument();

    // Resolves and renders KPIs
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Security Evidence & Audit Artifacts' })).toBeInTheDocument();
      expect(screen.getByText('Compliance Artifacts')).toBeInTheDocument();
      expect(screen.getByText('Cryptographic Integrity')).toBeInTheDocument();
      expect(screen.getByText('Supply Chain Standard')).toBeInTheDocument();
      expect(screen.getByText('Compliance Retention')).toBeInTheDocument();
    });

    // Check table title
    expect(screen.getByText('Official Pipeline Evidence Registry')).toBeInTheDocument();
  });

  it('renders all evidence artifacts in the registry table', async () => {
    vi.mocked(evidenceService.getEvidence).mockResolvedValue([...MOCK_EVIDENCE]);

    render(
      <MemoryRouter>
        <EvidencePage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('cosign-signature-bundle.json')).toBeInTheDocument();
      expect(screen.getByText('trivy-cve-scan-report.sarif')).toBeInTheDocument();
      expect(screen.getByText('checkov-iac-compliance.json')).toBeInTheDocument();
      expect(screen.getByText('zap-dast-security-summary.html')).toBeInTheDocument();
      expect(screen.getByText('kyverno-admission-audit.log')).toBeInTheDocument();
      expect(screen.getByText('gitleaks-secret-audit.json')).toBeInTheDocument();
      expect(screen.getByText('sonarcloud-quality-gate.json')).toBeInTheDocument();
    });
  });

  it('filters artifacts by search query', async () => {
    vi.mocked(evidenceService.getEvidence).mockResolvedValue([...MOCK_EVIDENCE]);

    render(
      <MemoryRouter>
        <EvidencePage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('cosign-signature-bundle.json')).toBeInTheDocument();
    });

    const searchInput = screen.getByLabelText('Search compliance artifacts');
    fireEvent.change(searchInput, { target: { value: 'cosign' } });

    // Only Cosign should remain visible
    expect(screen.getByText('cosign-signature-bundle.json')).toBeInTheDocument();
    expect(screen.queryByText('trivy-cve-scan-report.sarif')).not.toBeInTheDocument();
    expect(screen.queryByText('checkov-iac-compliance.json')).not.toBeInTheDocument();
  });

  it('filters artifacts using category pills', async () => {
    vi.mocked(evidenceService.getEvidence).mockResolvedValue([...MOCK_EVIDENCE]);

    render(
      <MemoryRouter>
        <EvidencePage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('checkov-iac-compliance.json')).toBeInTheDocument();
    });

    // Click "IaC & Cloud" tab
    const iacTab = screen.getByRole('tab', { name: 'IaC & Cloud' });
    fireEvent.click(iacTab);

    // Only Checkov artifact should match
    expect(screen.getByText('checkov-iac-compliance.json')).toBeInTheDocument();
    expect(screen.queryByText('cosign-signature-bundle.json')).not.toBeInTheDocument();
    expect(screen.queryByText('trivy-cve-scan-report.sarif')).not.toBeInTheDocument();
  });

  it('opens and closes the artifact inspector modal', async () => {
    vi.mocked(evidenceService.getEvidence).mockResolvedValue([...MOCK_EVIDENCE]);

    render(
      <MemoryRouter>
        <EvidencePage />
      </MemoryRouter>
    );

    expect(await screen.findByText('cosign-signature-bundle.json')).toBeInTheDocument();

    // Click inspect on Cosign artifact
    const inspectBtn = screen.getByLabelText('Inspect cosign-signature-bundle.json');
    fireEvent.click(inspectBtn);

    // Modal dialog should open
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('SHA-256 Cryptographic Digest')).toBeInTheDocument();
    expect(screen.getByText('Raw Artifact Payload Preview')).toBeInTheDocument();
    expect(screen.getByText('Compliance Audit Significance')).toBeInTheDocument();

    // Close modal
    const closeBtn = screen.getByRole('button', { name: 'Close Inspector' });
    fireEvent.click(closeBtn);

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('handles error state and recovers via retry button', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(evidenceService.getEvidence)
      .mockRejectedValueOnce(new Error('Network error loading evidence'))
      .mockResolvedValueOnce([...MOCK_EVIDENCE]);

    render(
      <MemoryRouter>
        <EvidencePage />
      </MemoryRouter>
    );

    expect(await screen.findByText('Failed to load compliance evidence')).toBeInTheDocument();
    expect(screen.getByText('Network error loading evidence')).toBeInTheDocument();

    const retryBtn = screen.getByRole('button', { name: /retry request/i });
    fireEvent.click(retryBtn);

    expect(await screen.findByText('cosign-signature-bundle.json')).toBeInTheDocument();
    expect(screen.queryByText('Failed to load compliance evidence')).not.toBeInTheDocument();
    errorSpy.mockRestore();
  });
});
