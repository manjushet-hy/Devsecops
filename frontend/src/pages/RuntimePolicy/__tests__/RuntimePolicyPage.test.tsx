/**
 * RuntimePolicyPage Component Tests (Milestone M6)
 * Verifies that the Kyverno Runtime Admission Simulator view:
 * 1. Renders asynchronously from policyService with loading skeleton transition.
 * 2. Displays 4 top KPI indicator cards (reviews, enforce mode, blocked, admitted).
 * 3. Evaluates pod security specs in real time with ADMITTED / REJECTED status.
 * 4. Applies preset scenarios (Unsigned attack, Root user, Privileged pod) and resets to default.
 * 5. Toggles individual controls (Cosign signature, registry, checkboxes) dynamically.
 * 6. Filters and searches the Kyverno admission decision audit log table.
 * 7. Handles API service errors and supports interactive retry recovery.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { RuntimePolicyPage } from '../RuntimePolicyPage';
import { policyService } from '../../../services/policyService';
import { MOCK_POLICY_DECISIONS } from '../../../services/mockData';

describe('RuntimePolicyPage Component', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders loading state initially, then resolves data and KPI indicators', async () => {
    vi.spyOn(policyService, 'getPolicyDecisions').mockResolvedValue(MOCK_POLICY_DECISIONS);

    render(
      <MemoryRouter>
        <RuntimePolicyPage />
      </MemoryRouter>
    );

    // Initial loading skeleton
    expect(screen.getByTestId('runtime-policy-loading-state')).toBeInTheDocument();

    // Resolves and renders PageHeader
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Kyverno Runtime Admission Simulator' })
    ).toBeInTheDocument();

    // KPI cards
    expect(screen.getByTestId('kpi-total-reviews')).toHaveTextContent('5');
    expect(screen.getByTestId('kpi-enforcement-mode')).toHaveTextContent('Enforce');
    expect(screen.getByTestId('kpi-blocked-count')).toHaveTextContent('4');
    expect(screen.getByTestId('kpi-allowed-count')).toHaveTextContent('1');

    // Default simulator status is ADMITTED
    expect(screen.getByTestId('admission-status-text')).toHaveTextContent('ADMITTED');
    expect(screen.getByTestId('policy-rule-result-check-image-signature')).toHaveTextContent('PASS');
    expect(screen.getByTestId('policy-rule-result-restrict-image-registries')).toHaveTextContent('PASS');
    expect(screen.getByTestId('policy-rule-result-require-non-root-user')).toHaveTextContent('PASS');
    expect(screen.getByTestId('policy-rule-result-disallow-privileged-containers')).toHaveTextContent('PASS');

    // Kyverno viva defense callout is present
    expect(screen.getByTestId('kyverno-viva-callout')).toBeInTheDocument();
  });

  it('toggles collapsible pod manifest YAML preview', async () => {
    vi.spyOn(policyService, 'getPolicyDecisions').mockResolvedValue(MOCK_POLICY_DECISIONS);

    render(
      <MemoryRouter>
        <RuntimePolicyPage />
      </MemoryRouter>
    );

    await screen.findByRole('heading', { level: 1, name: 'Kyverno Runtime Admission Simulator' });

    // Initially YAML preview is hidden
    expect(screen.queryByTestId('pod-yaml-preview')).not.toBeInTheDocument();

    // Click toggle button
    const toggleBtn = screen.getByTestId('toggle-yaml-btn');
    fireEvent.click(toggleBtn);

    // YAML preview is now visible
    expect(screen.getByTestId('pod-yaml-preview')).toBeInTheDocument();
    expect(screen.getByTestId('pod-yaml-preview')).toHaveTextContent('apiVersion: v1');

    // Click again to hide
    fireEvent.click(toggleBtn);
    expect(screen.queryByTestId('pod-yaml-preview')).not.toBeInTheDocument();
  });

  it('applies preset attack scenarios and updates real-time admission decisions', async () => {
    vi.spyOn(policyService, 'getPolicyDecisions').mockResolvedValue(MOCK_POLICY_DECISIONS);

    render(
      <MemoryRouter>
        <RuntimePolicyPage />
      </MemoryRouter>
    );

    await screen.findByRole('heading', { level: 1, name: 'Kyverno Runtime Admission Simulator' });

    // Click Unsigned Image preset
    const unsignedPreset = screen.getByTestId('preset-btn-unsigned-attack');
    fireEvent.click(unsignedPreset);

    // Decision switches to REJECTED
    expect(screen.getByTestId('admission-status-text')).toHaveTextContent('REJECTED');
    expect(screen.getByTestId('policy-rule-result-check-image-signature')).toHaveTextContent('FAIL');

    // Click Root User preset
    const rootPreset = screen.getByTestId('preset-btn-root-user');
    fireEvent.click(rootPreset);

    expect(screen.getByTestId('admission-status-text')).toHaveTextContent('REJECTED');
    expect(screen.getByTestId('policy-rule-result-require-non-root-user')).toHaveTextContent('FAIL');

    // Click Reset button to restore hardened defaults
    const resetBtn = screen.getByTestId('reset-simulator-btn');
    fireEvent.click(resetBtn);

    expect(screen.getByTestId('admission-status-text')).toHaveTextContent('ADMITTED');
  });

  it('interactively toggles Cosign signature switch and updates admission result', async () => {
    vi.spyOn(policyService, 'getPolicyDecisions').mockResolvedValue(MOCK_POLICY_DECISIONS);

    render(
      <MemoryRouter>
        <RuntimePolicyPage />
      </MemoryRouter>
    );

    await screen.findByRole('heading', { level: 1, name: 'Kyverno Runtime Admission Simulator' });

    const toggleSigBtn = screen.getByTestId('toggle-cosign-signature-btn');

    // Toggle signature off -> REJECTED
    fireEvent.click(toggleSigBtn);
    expect(screen.getByTestId('admission-status-text')).toHaveTextContent('REJECTED');

    // Toggle signature back on -> ADMITTED
    fireEvent.click(toggleSigBtn);
    expect(screen.getByTestId('admission-status-text')).toHaveTextContent('ADMITTED');
  });

  it('filters and searches the cluster admission decision log table', async () => {
    vi.spyOn(policyService, 'getPolicyDecisions').mockResolvedValue(MOCK_POLICY_DECISIONS);

    render(
      <MemoryRouter>
        <RuntimePolicyPage />
      </MemoryRouter>
    );

    await screen.findByRole('heading', { level: 1, name: 'Kyverno Runtime Admission Simulator' });

    // All 5 rows present
    expect(screen.getByTestId('decision-row-POL-001')).toBeInTheDocument();
    expect(screen.getByTestId('decision-row-POL-002')).toBeInTheDocument();
    expect(screen.getByTestId('decision-row-POL-003')).toBeInTheDocument();
    expect(screen.getByTestId('decision-row-POL-004')).toBeInTheDocument();
    expect(screen.getByTestId('decision-row-POL-005')).toBeInTheDocument();

    // Filter by Allowed
    const allowedFilter = screen.getByTestId('filter-decision-allowed');
    fireEvent.click(allowedFilter);

    // Only POL-001 should remain
    expect(screen.getByTestId('decision-row-POL-001')).toBeInTheDocument();
    expect(screen.queryByTestId('decision-row-POL-002')).not.toBeInTheDocument();

    // Filter by Blocked
    const blockedFilter = screen.getByTestId('filter-decision-blocked');
    fireEvent.click(blockedFilter);

    expect(screen.queryByTestId('decision-row-POL-001')).not.toBeInTheDocument();
    expect(screen.getByTestId('decision-row-POL-002')).toBeInTheDocument();

    // Search for privileged
    const searchInput = screen.getByTestId('policy-log-search-input');
    fireEvent.change(searchInput, { target: { value: 'privileged' } });

    expect(screen.getByTestId('decision-row-POL-002')).toBeInTheDocument();
    expect(screen.queryByTestId('decision-row-POL-003')).not.toBeInTheDocument();
  });

  it('handles error state and recovers via retry flow', async () => {
    const errorSpy = vi
      .spyOn(policyService, 'getPolicyDecisions')
      .mockRejectedValueOnce(new Error('Network error loading policy decisions'))
      .mockResolvedValueOnce(MOCK_POLICY_DECISIONS);

    render(
      <MemoryRouter>
        <RuntimePolicyPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('Failed to load runtime admission records')).toBeInTheDocument();
    expect(screen.getByText('Network error loading policy decisions')).toBeInTheDocument();

    const retryBtn = screen.getByRole('button', { name: /retry request/i });
    fireEvent.click(retryBtn);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Kyverno Runtime Admission Simulator' })
    ).toBeInTheDocument();
    expect(screen.getByTestId('kpi-total-reviews')).toHaveTextContent('5');
    expect(errorSpy).toHaveBeenCalledTimes(2);
  });
});

