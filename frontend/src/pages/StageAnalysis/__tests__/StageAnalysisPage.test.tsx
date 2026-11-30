/**
 * StageAnalysisPage Component Tests (Milestone M5)
 * Verifies that the Stage Analysis view:
 * 1. Renders asynchronously from stageAnalysisService with loading skeleton transition.
 * 2. Displays the 7-tool tab navigation bar and defaults to Gitleaks.
 * 3. Switches active tools when tabs are clicked and renders tool-specific gate rules, metrics, and viva advice.
 * 4. Displays before-and-after vulnerability comparisons (including Checkov remaining backlog).
 * 5. Respects initial deep-link ?tool= URL search parameters.
 * 6. Handles API service errors and supports interactive retry recovery.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { StageAnalysisPage } from '../StageAnalysisPage';
import { stageAnalysisService } from '../../../services/stageAnalysisService';
import { MOCK_STAGE_ANALYSIS } from '../../../services/mockData';

describe('StageAnalysisPage Component', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders loading state initially, then resolves data and defaults to Gitleaks', async () => {
    vi.spyOn(stageAnalysisService, 'getStageAnalysis').mockResolvedValue(MOCK_STAGE_ANALYSIS);

    render(
      <MemoryRouter>
        <StageAnalysisPage />
      </MemoryRouter>
    );

    // Initial loading skeleton
    expect(screen.getByTestId('stage-analysis-loading-state')).toBeInTheDocument();

    // Resolves and renders PageHeader
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Pipeline Stage Analysis' })
    ).toBeInTheDocument();

    // Verifies all 7 tool tabs exist
    expect(screen.getByTestId('tool-tab-gitleaks')).toBeInTheDocument();
    expect(screen.getByTestId('tool-tab-sonarcloud')).toBeInTheDocument();
    expect(screen.getByTestId('tool-tab-checkov')).toBeInTheDocument();
    expect(screen.getByTestId('tool-tab-trivy')).toBeInTheDocument();
    expect(screen.getByTestId('tool-tab-cosign')).toBeInTheDocument();
    expect(screen.getByTestId('tool-tab-kyverno')).toBeInTheDocument();
    expect(screen.getByTestId('tool-tab-owasp-zap')).toBeInTheDocument();

    // Default active tool panel is Gitleaks
    expect(screen.getByTestId('tool-panel-gitleaks')).toBeInTheDocument();
    expect(screen.getByTestId('metric-flaws-delta')).toHaveTextContent('4 → 0');
    expect(screen.getByTestId('metric-pass-rate')).toHaveTextContent('97.6%');
    expect(screen.getByTestId('metric-duration')).toHaveTextContent('12s');
    expect(screen.getByTestId('metric-critical-resolved')).toHaveTextContent('4');

    // Gate rule and developer mistake text
    expect(screen.getByTestId('gate-rule-text')).toHaveTextContent(
      'Exit 1 if any high-entropy secret, private key, or cloud token is detected.'
    );
    expect(screen.getByTestId('common-mistake-text')).toHaveTextContent(/Committing developer .env files/i);
    expect(screen.getByTestId('how-to-avoid-text')).toHaveTextContent(/AWS Secrets Manager/i);
    expect(screen.getByTestId('viva-defense-text')).toHaveTextContent(/scanning git commit history for high-entropy secrets/i);
  });

  it('switches active tool when tab is clicked and updates metrics and advice', async () => {
    vi.spyOn(stageAnalysisService, 'getStageAnalysis').mockResolvedValue(MOCK_STAGE_ANALYSIS);

    render(
      <MemoryRouter>
        <StageAnalysisPage />
      </MemoryRouter>
    );

    await screen.findByRole('heading', { level: 1, name: 'Pipeline Stage Analysis' });

    // Click on Trivy tab
    const trivyTab = screen.getByTestId('tool-tab-trivy');
    fireEvent.click(trivyTab);

    // Active tool switches to Trivy
    expect(screen.getByTestId('tool-panel-trivy')).toBeInTheDocument();
    expect(screen.getByTestId('metric-flaws-delta')).toHaveTextContent('12 → 0');
    expect(screen.getByTestId('metric-pass-rate')).toHaveTextContent('90.5%');
    expect(screen.getByTestId('metric-duration')).toHaveTextContent('1m 40s');
    expect(screen.getByTestId('metric-critical-resolved')).toHaveTextContent('12');

    // Trivy gate rule
    expect(screen.getByTestId('gate-rule-text')).toHaveTextContent(
      'Zero CRITICAL severity CVEs allowed in OS packages or language dependencies.'
    );
    expect(screen.getByTestId('common-mistake-text')).toHaveTextContent(/Using bloated, outdated base images/i);
    expect(screen.getByTestId('viva-defense-text')).toHaveTextContent(/Log4Shell CVE-2021-44228/i);
  });

  it('correctly displays remaining backlog for Checkov IaC scanning', async () => {
    vi.spyOn(stageAnalysisService, 'getStageAnalysis').mockResolvedValue(MOCK_STAGE_ANALYSIS);

    render(
      <MemoryRouter>
        <StageAnalysisPage />
      </MemoryRouter>
    );

    await screen.findByRole('heading', { level: 1, name: 'Pipeline Stage Analysis' });

    // Click on Checkov tab
    const checkovTab = screen.getByTestId('tool-tab-checkov');
    fireEvent.click(checkovTab);

    // Active tool switches to Checkov
    expect(screen.getByTestId('tool-panel-checkov')).toBeInTheDocument();
    expect(screen.getByTestId('metric-flaws-delta')).toHaveTextContent('31 → 3');
    expect(screen.getByTestId('metric-pass-rate')).toHaveTextContent('88.1%');
    expect(screen.getByTestId('metric-critical-resolved')).toHaveTextContent('28');

    // Both eliminated and remaining comparison bars are present
    expect(screen.getByTestId('eliminated-comparison-bar')).toBeInTheDocument();
    expect(screen.getByTestId('remaining-comparison-bar')).toBeInTheDocument();
    expect(screen.getByText('3 Low/Medium Backlog')).toBeInTheDocument();
  });

  it('respects deep-link ?tool= URL parameter on initial mount', async () => {
    vi.spyOn(stageAnalysisService, 'getStageAnalysis').mockResolvedValue(MOCK_STAGE_ANALYSIS);

    render(
      <MemoryRouter initialEntries={['/stages?tool=Kyverno']}>
        <StageAnalysisPage />
      </MemoryRouter>
    );

    await screen.findByRole('heading', { level: 1, name: 'Pipeline Stage Analysis' });

    // Active tool should immediately be Kyverno
    expect(screen.getByTestId('tool-panel-kyverno')).toBeInTheDocument();
    expect(screen.getByTestId('gate-rule-text')).toHaveTextContent(
      'Kubernetes admission controller rejects unsigned images, root user, or privileged containers.'
    );
    expect(screen.getByTestId('viva-defense-text')).toHaveTextContent(/Unlike Open Policy Agent/i);
  });

  it('handles error state and recovers via retry flow', async () => {
    const errorSpy = vi
      .spyOn(stageAnalysisService, 'getStageAnalysis')
      .mockRejectedValueOnce(new Error('Network error loading stage analyses'))
      .mockResolvedValueOnce(MOCK_STAGE_ANALYSIS);

    render(
      <MemoryRouter>
        <StageAnalysisPage />
      </MemoryRouter>
    );

    // Error state is rendered
    expect(await screen.findByText('Failed to load stage analysis metrics')).toBeInTheDocument();
    expect(screen.getByText('Network error loading stage analyses')).toBeInTheDocument();

    // Click retry button
    const retryBtn = screen.getByRole('button', { name: /retry request/i });
    fireEvent.click(retryBtn);

    // Successfully recovers and renders content
    expect(await screen.findByRole('heading', { level: 1, name: 'Pipeline Stage Analysis' })).toBeInTheDocument();
    expect(screen.getByTestId('tool-panel-gitleaks')).toBeInTheDocument();
    expect(errorSpy).toHaveBeenCalledTimes(2);
  });
});

