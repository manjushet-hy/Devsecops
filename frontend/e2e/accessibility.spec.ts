import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '../..');
const resultsDir = path.join(repoRoot, 'test-results');

const PAGES = [
  { slug: 'overview', path: '/' },
  { slug: 'pipeline-runs', path: '/runs' },
  { slug: 'findings', path: '/findings' },
  { slug: 'stage-analysis', path: '/stages' },
  { slug: 'fix-checklist', path: '/checklist' },
  { slug: 'runtime-policy', path: '/policy' },
  { slug: 'evidence', path: '/evidence' },
];

const VIEWPORTS = [
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'mobile-390', width: 390, height: 844 },
];

const THEMES = ['light', 'dark'] as const;

interface AxeRecord {
  page: string;
  path: string;
  theme: string;
  viewport: string;
  violationCount: number;
  violations: Array<{
    id: string;
    impact: string | null | undefined;
    description: string;
    helpUrl: string;
    nodes: number;
    targets: string[];
  }>;
}

test.describe('WCAG Accessibility Audit (axe-core across all pages, themes, and widths)', () => {
  test('zero axe violations across 7 pages x 2 themes x 3 widths (42 scans)', async ({ page }) => {
    test.setTimeout(180_000);
    fs.mkdirSync(resultsDir, { recursive: true });

    const records: AxeRecord[] = [];
    const allFailures: string[] = [];

    for (const pg of PAGES) {
      for (const theme of THEMES) {
        for (const vp of VIEWPORTS) {
          await page.setViewportSize({ width: vp.width, height: vp.height });
          await page.goto(pg.path);
          await page.locator('h1').waitFor({ state: 'visible' });

          await page.evaluate((targetTheme) => {
            localStorage.setItem('gaterail_theme', targetTheme);
            if (targetTheme === 'dark') {
              document.documentElement.classList.add('dark');
            } else {
              document.documentElement.classList.remove('dark');
            }
          }, theme);

          // Wait briefly for CSS transitions / chart layout to settle
          await page.waitForTimeout(150);

          const results = await new AxeBuilder({ page }).analyze();
          const mapped = results.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            description: v.description,
            helpUrl: v.helpUrl,
            nodes: v.nodes.length,
            targets: v.nodes.map((n) => n.target.join(' ')),
          }));

          records.push({
            page: pg.slug,
            path: pg.path,
            theme,
            viewport: vp.name,
            violationCount: mapped.length,
            violations: mapped,
          });

          for (const v of mapped) {
            allFailures.push(
              `[${pg.slug} | ${theme} | ${vp.name}] rule=${v.id} severity=${v.impact} nodes=${v.nodes} targets=${v.targets.join(' | ')}`
            );
          }
        }
      }
    }

    fs.writeFileSync(
      path.join(resultsDir, 'axe-report.json'),
      JSON.stringify({ totalScans: records.length, totalViolations: allFailures.length, records }, null, 2),
      'utf-8'
    );

    expect(allFailures, `Accessibility violations found:\n${allFailures.join('\n')}`).toEqual([]);
  });
});

