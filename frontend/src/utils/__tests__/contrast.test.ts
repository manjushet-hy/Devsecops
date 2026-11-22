/**
 * Unit Tests for WCAG 2.1 Contrast Ratios
 * Asserts that all text, surface, and gradient stops meet strict accessibility guidelines:
 * - Small text on any gradient stop >= 4.5:1 (WCAG AA Normal)
 * - Large numbers on any gradient stop >= 3.0:1 (WCAG AA Large)
 * - Light and dark mode text and surface pairings meet WCAG AA
 */

import { describe, it, expect } from 'vitest';
import {
  getContrastRatio,
  auditContrast,
  DESIGN_TOKENS,
} from '../contrast';

describe('WCAG 2.1 Contrast Verification', () => {
  it('confirms the exact user-recomputed failing baseline values for old light stops', () => {
    // Verifying why emerald-600 (#059669) and sky-600 (#0284C7) were rejected
    const emerald600Ratio = getContrastRatio('#FFFFFF', '#059669');
    const sky600Ratio = getContrastRatio('#FFFFFF', '#0284C7');

    expect(emerald600Ratio).toBeCloseTo(3.77, 1);
    expect(emerald600Ratio).toBeLessThan(4.5); // Fails normal text AA

    expect(sky600Ratio).toBeCloseTo(4.10, 1);
    expect(sky600Ratio).toBeLessThan(4.5); // Fails normal text AA
  });

  describe('KPI Card Gradients - All Stops Meet >= 4.5:1 for Small White Text', () => {
    const white = DESIGN_TOKENS.text.white;

    Object.entries(DESIGN_TOKENS.gradients).forEach(([key, grad]) => {
      describe(`Gradient: ${grad.name} (${key})`, () => {
        it(`start stop (${grad.start}) meets >= 4.5:1 for small text`, () => {
          const ratio = getContrastRatio(white, grad.start);
          expect(ratio).toBeGreaterThanOrEqual(4.5);
        });

        it(`middle stop (${grad.middle}) meets >= 4.5:1 for small text`, () => {
          const ratio = getContrastRatio(white, grad.middle);
          expect(ratio).toBeGreaterThanOrEqual(4.5);
        });

        it(`end stop (${grad.end}) meets >= 4.5:1 for small text`, () => {
          const ratio = getContrastRatio(white, grad.end);
          expect(ratio).toBeGreaterThanOrEqual(4.5);
        });

        it(`all stops meet >= 3.0:1 for large bold numbers`, () => {
          expect(getContrastRatio(white, grad.start)).toBeGreaterThanOrEqual(3.0);
          expect(getContrastRatio(white, grad.middle)).toBeGreaterThanOrEqual(3.0);
          expect(getContrastRatio(white, grad.end)).toBeGreaterThanOrEqual(3.0);
        });
      });
    });
  });

  describe('Light Theme Surfaces and Text', () => {
    it('normal page text reaches >= 4.5:1', () => {
      const audit = auditContrast(
        'Light Page Text',
        DESIGN_TOKENS.text.lightPage,
        DESIGN_TOKENS.surfaces.lightPageBg,
        false
      );
      expect(audit.passes).toBe(true);
      expect(audit.ratio).toBeGreaterThanOrEqual(7.0); // AAA
    });

    it('card primary text reaches >= 4.5:1', () => {
      const audit = auditContrast(
        'Light Card Text',
        DESIGN_TOKENS.text.lightPage,
        DESIGN_TOKENS.surfaces.lightCardBg,
        false
      );
      expect(audit.passes).toBe(true);
      expect(audit.ratio).toBeGreaterThanOrEqual(7.0); // AAA
    });

    it('card muted text reaches >= 4.5:1', () => {
      const audit = auditContrast(
        'Light Muted Text',
        DESIGN_TOKENS.text.lightMuted,
        DESIGN_TOKENS.surfaces.lightCardBg,
        false
      );
      expect(audit.passes).toBe(true);
      expect(audit.ratio).toBeGreaterThanOrEqual(4.5); // AA
    });

    it('brand active pill text reaches >= 4.5:1', () => {
      const audit = auditContrast(
        'Light Brand Pill Text',
        DESIGN_TOKENS.text.brandBlue,
        DESIGN_TOKENS.surfaces.lightActivePillBg,
        false
      );
      expect(audit.passes).toBe(true);
      expect(audit.ratio).toBeGreaterThanOrEqual(4.5); // AA
    });

    it('UI focus ring meets >= 3.0:1', () => {
      const audit = auditContrast(
        'UI Focus Ring (Light)',
        DESIGN_TOKENS.focusRings.light,
        DESIGN_TOKENS.surfaces.lightCardBg,
        true
      );
      expect(audit.passes).toBe(true);
      expect(audit.ratio).toBeGreaterThanOrEqual(3.0);
    });
  });

  describe('Dark Theme Surfaces and Text', () => {
    it('normal page text reaches >= 4.5:1', () => {
      const audit = auditContrast(
        'Dark Page Text',
        DESIGN_TOKENS.text.darkPage,
        DESIGN_TOKENS.surfaces.darkPageBg,
        false
      );
      expect(audit.passes).toBe(true);
      expect(audit.ratio).toBeGreaterThanOrEqual(7.0); // AAA
    });

    it('card primary text reaches >= 4.5:1', () => {
      const audit = auditContrast(
        'Dark Card Text',
        DESIGN_TOKENS.text.darkPage,
        DESIGN_TOKENS.surfaces.darkCardBg,
        false
      );
      expect(audit.passes).toBe(true);
      expect(audit.ratio).toBeGreaterThanOrEqual(7.0); // AAA
    });

    it('card muted text reaches >= 4.5:1', () => {
      const audit = auditContrast(
        'Dark Muted Text',
        DESIGN_TOKENS.text.darkMuted,
        DESIGN_TOKENS.surfaces.darkCardBg,
        false
      );
      expect(audit.passes).toBe(true);
      expect(audit.ratio).toBeGreaterThanOrEqual(4.5); // AA
    });

    it('UI focus ring meets >= 3.0:1', () => {
      const audit = auditContrast(
        'UI Focus Ring (Dark)',
        DESIGN_TOKENS.focusRings.dark,
        DESIGN_TOKENS.surfaces.darkCardBg,
        true
      );
      expect(audit.passes).toBe(true);
      expect(audit.ratio).toBeGreaterThanOrEqual(3.0);
    });

    it('generates the complete markdown table without errors', async () => {
      const { generateContrastAuditTable } = await import('../contrast');
      const table = generateContrastAuditTable();
      expect(table).toContain('| Element / Color Pairing |');
    });
  });
});
