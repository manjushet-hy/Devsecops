import { test, expect, type Page } from '@playwright/test';

const ROUTES = [
  { path: '/', expectedTitle: 'Overview · GateRail', heading: 'Overview', marker: 'Before and after' },
  { path: '/runs', expectedTitle: 'Pipeline Runs & Security Gates · GateRail', heading: 'Pipeline Runs & Security Gates', marker: 'Hardened production release' },
  { path: '/findings', expectedTitle: 'Vulnerability & Compliance Findings · GateRail', heading: 'Vulnerability & Compliance Findings', marker: 'Log4Shell' },
  { path: '/stages', expectedTitle: 'Pipeline Stage Analysis · GateRail', heading: 'Pipeline Stage Analysis', marker: 'Gitleaks' },
  { path: '/checklist', expectedTitle: 'Remediation Fix Checklist · GateRail', heading: 'Remediation Fix Checklist', marker: 'Fix Now' },
  { path: '/policy', expectedTitle: 'Kyverno Runtime Admission Simulator · GateRail', heading: 'Kyverno Runtime Admission Simulator', marker: 'check-image-signature' },
  { path: '/runtime-policy', expectedTitle: 'Kyverno Runtime Admission Simulator · GateRail', heading: 'Kyverno Runtime Admission Simulator', marker: 'check-image-signature' },
  { path: '/evidence', expectedTitle: 'Security Evidence & Audit Artifacts · GateRail', heading: 'Security Evidence & Audit Artifacts', marker: 'cosign-signature-bundle.json' },
];

function attachErrorListeners(page: Page) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });
  return { consoleErrors, pageErrors };
}

test.describe('GateRail End-to-End Functional Suite', () => {
  test('every route loads with exact title, breadcrumb, H1, content, and zero console errors', async ({ page }) => {
    const { consoleErrors, pageErrors } = attachErrorListeners(page);

    for (const route of ROUTES) {
      await page.goto(route.path);
      await expect(page).toHaveTitle(route.expectedTitle);

      const breadcrumb = page.locator('nav[aria-label="Breadcrumb"]');
      await expect(breadcrumb).toBeVisible();

      const h1 = page.locator('h1');
      await expect(h1).toHaveCount(1);
      await expect(h1).toHaveText(route.heading);

      await expect(page.getByText(route.marker).first()).toBeVisible();
    }

    expect(consoleErrors, `Console errors encountered: ${consoleErrors.join('; ')}`).toEqual([]);
    expect(pageErrors, `Uncaught page errors encountered: ${pageErrors.join('; ')}`).toEqual([]);
  });

  test('sidebar navigation, sidebar collapse persistence, and dark theme persistence across reloads', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // Navigate via sidebar
    await page.locator('#main-sidebar').getByRole('link', { name: 'Pipeline Runs' }).click();
    await expect(page).toHaveURL(/\/runs$/);
    await expect(page.locator('h1')).toHaveText('Pipeline Runs & Security Gates');

    // Collapse sidebar and reload
    const collapseBtn = page.getByRole('button', { name: 'Collapse sidebar' });
    await collapseBtn.click();
    await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible();

    // Toggle dark theme and verify persistence after reload
    const themeBtn = page.getByRole('button', { name: 'Switch to dark mode' });
    await themeBtn.click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible();

    // Reset state back to light & expanded and confirm reload remembers it
    await page.getByRole('button', { name: 'Switch to light mode' }).click();
    await page.getByRole('button', { name: 'Expand sidebar' }).click();
    await page.reload();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
    await expect(page.getByRole('button', { name: 'Collapse sidebar' })).toBeVisible();
  });

  test('Ctrl+K command palette opens, filters, navigates, closes on Escape, and restores focus', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toHaveText('Overview');

    // Focus a specific button, open Command Palette with Ctrl+K, verify Escape restores focus
    const themeBtn = page.getByRole('button', { name: /Switch to (dark|light) mode/i });
    await themeBtn.focus();
    await expect(themeBtn).toBeFocused();

    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const searchInput = dialog.getByLabel('Search commands or pages');
    await expect(searchInput).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(themeBtn).toBeFocused();

    // Re-open, type query to filter commands, navigate to Findings
    await page.keyboard.press('Control+k');
    await expect(dialog).toBeVisible();
    await searchInput.fill('Findings');
    await expect(dialog.getByText('Compliance Evidence')).toBeHidden();
    await page.keyboard.press('Enter');

    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/findings$/);
    await expect(page.locator('h1')).toHaveText('Vulnerability & Compliance Findings');
  });

  test('notification bell opens gate alerts dropdown', async ({ page }) => {
    await page.goto('/');
    const bell = page.getByRole('button', { name: 'View security notifications' });
    await bell.click();

    await expect(page.getByText('Pipeline Gate Alerts (3)')).toBeVisible();
    await expect(page.getByText('Run 41')).toBeVisible();
    await expect(page.getByText('Run 40')).toBeVisible();
    await expect(page.getByText('Run 39')).toBeVisible();
  });

  test('Overview KPI values, +6m 33s overhead, Gate Rail replay (#42 & #41), and Before/After slider work', async ({ page }) => {
    await page.goto('/');

    // Explicit Overview KPI values & +6m 33s
    const kpiCards = page.getByTestId('kpi-card');
    await expect(kpiCards).toHaveCount(4);
    await expect(kpiCards.nth(0)).toContainText('Critical CVEs');
    await expect(kpiCards.nth(0)).toContainText('100% eliminated');
    await expect(kpiCards.nth(1)).toContainText('Leaked Secrets');
    await expect(kpiCards.nth(1)).toContainText('Zero in release');
    await expect(kpiCards.nth(2)).toContainText('Misconfigurations');
    await expect(kpiCards.nth(2)).toContainText('90.3% eliminated');
    await expect(kpiCards.nth(3)).toContainText('Pipeline Duration');
    await expect(kpiCards.nth(3)).toContainText('7m 05s');
    await expect(page.getByText('+6m 33s overhead')).toBeVisible();
    await expect(page.getByTestId('gate-time-pill')).toContainText('+6m 33s');

    // Gate Rail Replay Run #42 (all 6 pass)
    await page.getByTestId('run-chip-42').click();
    await page.getByTestId('replay-run-button').click();
    await expect(page.getByTestId('gate-status-message')).toContainText('All six gates passed', { timeout: 15_000 });

    // Gate Rail Replay Run #41 (stops at Trivy)
    await page.getByTestId('run-chip-41').click();
    await page.getByTestId('replay-run-button').click();
    await expect(page.getByTestId('gate-status-message')).toContainText('Stopped at Trivy', { timeout: 15_000 });

    // Before/After slider changes both interpolated metric numbers and headline
    const slider = page.getByLabel('Compare baseline before versus pipeline after');
    const cveRow = page.getByTestId('metric-row-cves');
    const iacRow = page.getByTestId('metric-row-misconfigs');

    await slider.fill('0');
    await expect(page.getByTestId('scrubber-headline')).toHaveText('0 of 55');
    await expect(cveRow).toContainText('12');
    await expect(iacRow).toContainText('31');

    await slider.fill('50');
    await expect(page.getByTestId('scrubber-headline')).not.toHaveText('0 of 55');
    await expect(page.getByTestId('scrubber-headline')).not.toHaveText('52 of 55');
    await expect(cveRow).toContainText('6');
    await expect(iacRow).toContainText('17');

    await slider.fill('100');
    await expect(page.getByTestId('scrubber-headline')).toHaveText('52 of 55');
    await expect(cveRow).toContainText('0');
    await expect(iacRow).toContainText('3');
  });

  test('?simulate=loading shows skeleton and ?simulate=error shows error state with working retry', async ({ page }) => {
    // Loading simulation
    await page.goto('/?simulate=loading');
    await expect(page.getByTestId('overview-loading-state')).toBeVisible();
    await expect(page.locator('[aria-busy="true"]').first()).toBeVisible();

    // Error simulation & Retry recovery
    await page.goto('/?simulate=error');
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByText('Failed to Load Dashboard Overview')).toBeVisible();

    const retryBtn = page.getByRole('button', { name: 'Retry Request' });
    await retryBtn.click();

    await expect(page.getByTestId('kpi-card').first()).toBeVisible();
    await expect(page.getByRole('alert')).toHaveCount(0);
  });

  test('keyboard-only navigation through the sidebar moves across pages', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator('h1')).toHaveText('Overview');

    const firstNavLink = page.locator('#main-sidebar nav a').first();
    await firstNavLink.focus();
    await expect(firstNavLink).toBeFocused();

    // Tab to Pipeline Runs link and press Enter
    await page.keyboard.press('Tab');
    const runsLink = page.locator('#main-sidebar').getByRole('link', { name: 'Pipeline Runs' });
    await expect(runsLink).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/runs$/);
    await expect(page.locator('h1')).toHaveText('Pipeline Runs & Security Gates');

    // Continue tabbing to Findings and press Enter
    await page.keyboard.press('Tab');
    const findingsLink = page.locator('#main-sidebar').getByRole('link', { name: 'Findings' });
    await expect(findingsLink).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/findings$/);
    await expect(page.locator('h1')).toHaveText('Vulnerability & Compliance Findings');
  });

  if (process.env.PW_API_MODE === 'real') {
    test('real backend mode queries live NVD CVE intelligence on Findings page', async ({ page }) => {
      await page.goto('/findings');
      await expect(page.getByText('CVE-2021-44228 Log4Shell Remote Code Execution')).toBeVisible();

      await page.getByTestId('inspect-nvd-btn-FND-001').click();
      const modal = page.getByTestId('cve-detail-modal');
      await expect(modal).toBeVisible();
      await expect(modal).toContainText('10.0');
      await expect(modal).toContainText('CRITICAL');
      await expect(modal).toContainText('CWE-502');
      await expect(modal).toContainText(/CISA|KEV|Exploited/i);
    });
  }
});
