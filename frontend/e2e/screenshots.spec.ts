import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from '@playwright/test';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '../..');
const screenshotsDir = path.join(repoRoot, 'test-results', 'screenshots');

const PAGES = [
  { slug: 'overview', path: '/' },
  { slug: 'pipeline-runs', path: '/runs' },
  { slug: 'findings', path: '/findings' },
  { slug: 'stage-analysis', path: '/stages' },
  { slug: 'fix-checklist', path: '/checklist' },
  { slug: 'runtime-policy', path: '/policy' },
  { slug: 'evidence', path: '/evidence' },
];

test.describe('Responsive Visual Screenshots Capture', () => {
  test('captures light (1440px), dark (1440px), and mobile (390px) screenshots for all 7 pages', async ({ page }) => {
    test.setTimeout(120_000);
    fs.mkdirSync(screenshotsDir, { recursive: true });

    for (const pg of PAGES) {
      // 1. Desktop Light (1440x900)
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(pg.path);
      await page.locator('h1').waitFor({ state: 'visible' });
      await page.evaluate(() => {
        localStorage.setItem('gaterail_theme', 'light');
        document.documentElement.classList.remove('dark');
      });
      await page.waitForTimeout(350);
      await page.screenshot({
        path: path.join(screenshotsDir, `${pg.slug}-light.png`),
        fullPage: true,
      });

      // 2. Desktop Dark (1440x900)
      await page.evaluate(() => {
        localStorage.setItem('gaterail_theme', 'dark');
        document.documentElement.classList.add('dark');
      });
      await page.waitForTimeout(350);
      await page.screenshot({
        path: path.join(screenshotsDir, `${pg.slug}-dark.png`),
        fullPage: true,
      });

      // 3. Mobile Light (390x844)
      await page.setViewportSize({ width: 390, height: 844 });
      await page.evaluate(() => {
        localStorage.setItem('gaterail_theme', 'light');
        document.documentElement.classList.remove('dark');
      });
      await page.waitForTimeout(350);
      await page.screenshot({
        path: path.join(screenshotsDir, `${pg.slug}-mobile.png`),
        fullPage: true,
      });
    }
  });
});

