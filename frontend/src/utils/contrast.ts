/**
 * WCAG 2.1 Contrast Calculation Utilities
 * Implements the official W3C relative luminance and contrast ratio algorithms.
 * Used for automated verification of UI themes, gradient stops, and text pairings.
 */

export interface ColorRGB {
  r: number;
  g: number;
  b: number;
}

export interface ContrastAuditResult {
  element: string;
  fgHex: string;
  bgHex: string;
  ratio: number;
  formattedRatio: string;
  requiredRatio: number;
  passes: boolean;
  level: 'AAA' | 'AA' | 'FAIL';
}

/**
 * Parses a 3-character or 6-character hex color code into RGB channel values (0-255).
 */
export function hexToRgb(hex: string): ColorRGB {
  let cleanHex = hex.trim().replace(/^#/, '');

  if (cleanHex.length === 3) {
    cleanHex = cleanHex
      .split('')
      .map((char) => char + char)
      .join('');
  }

  if (cleanHex.length !== 6) {
    throw new Error(`Invalid hex color string: "${hex}"`);
  }

  const num = parseInt(cleanHex, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

/**
 * Computes the relative luminance of an sRGB color per WCAG 2.1 specification.
 * https://www.w3.org/WAI/GL/wiki/Relative_luminance
 */
export function getRelativeLuminance(rgb: ColorRGB): number {
  const normalize = (val: number): number => {
    const srgb = val / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  };

  const rLinear = normalize(rgb.r);
  const gLinear = normalize(rgb.g);
  const bLinear = normalize(rgb.b);

  return 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;
}

/**
 * Computes the WCAG 2.1 contrast ratio between two hex colors.
 * Always returns a value between 1.0 and 21.0.
 */
export function getContrastRatio(hex1: string, hex2: string): number {
  const lum1 = getRelativeLuminance(hexToRgb(hex1));
  const lum2 = getRelativeLuminance(hexToRgb(hex2));

  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);

  const ratio = (lighter + 0.05) / (darker + 0.05);
  return Math.round(ratio * 100) / 100;
}

/**
 * Evaluates whether a given foreground and background meet WCAG 2.1 AA requirements.
 * - Normal text (< 18pt regular or < 14pt bold): minimum 4.5:1
 * - Large text (>= 18pt regular or >= 14pt bold): minimum 3.0:1
 */
export function auditContrast(
  element: string,
  fgHex: string,
  bgHex: string,
  isLargeText: boolean = false
): ContrastAuditResult {
  const ratio = getContrastRatio(fgHex, bgHex);
  const requiredRatio = isLargeText ? 3.0 : 4.5;
  const passes = ratio >= requiredRatio;

  let level: 'AAA' | 'AA' | 'FAIL' = 'FAIL';
  if (isLargeText) {
    if (ratio >= 4.5) level = 'AAA';
    else if (ratio >= 3.0) level = 'AA';
  } else {
    if (ratio >= 7.0) level = 'AAA';
    else if (ratio >= 4.5) level = 'AA';
  }

  return {
    element,
    fgHex,
    bgHex,
    ratio,
    formattedRatio: `${ratio.toFixed(2)} : 1`,
    requiredRatio,
    passes,
    level,
  };
}

/**
 * Complete Token Registry for GateRail UI Gradients & Surfaces.
 * All stops are rigorously configured to satisfy WCAG 2.1 AA (>= 4.5:1 for white text).
 */
export const DESIGN_TOKENS = {
  text: {
    white: '#FFFFFF',
    lightPage: '#0F172A',
    lightMuted: '#475569',
    brandBlue: '#1D4ED8',
    darkPage: '#E5EDF9',
    darkMuted: '#94A3B8',
  },
  surfaces: {
    lightPageBg: '#F8FAFC',
    lightCardBg: '#FFFFFF',
    lightActivePillBg: '#EFF6FF',
    darkPageBg: '#0B1220',
    darkCardBg: '#111A2E',
  },
  focusRings: {
    light: '#2563EB',
    dark: '#60A5FA',
  },
  // All 5 KPI gradient configurations with start, middle, and end stops
  gradients: {
    blue: {
      name: 'Blue / Indigo',
      start: '#2563EB', // blue-600
      middle: '#1D4ED8', // blue-700
      end: '#3730A3', // indigo-800
    },
    emerald: {
      name: 'Emerald / Teal',
      start: '#047857', // emerald-700
      middle: '#115E59', // teal-800
      end: '#064E3B', // emerald-900
    },
    cyan: {
      name: 'Sky / Cyan',
      start: '#0369A1', // sky-700
      middle: '#155E75', // cyan-800
      end: '#1E3A8A', // blue-900
    },
    orangeRed: {
      name: 'Orange / Red',
      start: '#BE123C', // rose-700
      middle: '#991B1B', // red-800
      end: '#4C0519', // rose-950
    },
    amber: {
      name: 'Amber / Orange',
      start: '#B45309', // amber-700
      middle: '#9A3412', // orange-800
      end: '#78350F', // amber-900
    },
  },
};

/**
 * Generates the Markdown audit table directly from the evaluated token pairs.
 */
export function generateContrastAuditTable(): string {
  const audits: ContrastAuditResult[] = [
    auditContrast('Light Page Text (Normal)', DESIGN_TOKENS.text.lightPage, DESIGN_TOKENS.surfaces.lightPageBg, false),
    auditContrast('Light Card Text (Primary)', DESIGN_TOKENS.text.lightPage, DESIGN_TOKENS.surfaces.lightCardBg, false),
    auditContrast('Light Card Muted Text', DESIGN_TOKENS.text.lightMuted, DESIGN_TOKENS.surfaces.lightCardBg, false),
    auditContrast('Light Brand Active Pill Text', DESIGN_TOKENS.text.brandBlue, DESIGN_TOKENS.surfaces.lightActivePillBg, false),
    auditContrast('White Text on Blue Gradient (Start Stop)', '#FFFFFF', DESIGN_TOKENS.gradients.blue.start, false),
    auditContrast('White Text on Blue Gradient (Middle Stop)', '#FFFFFF', DESIGN_TOKENS.gradients.blue.middle, false),
    auditContrast('White Text on Blue Gradient (End Stop)', '#FFFFFF', DESIGN_TOKENS.gradients.blue.end, false),
    auditContrast('White Text on Emerald Gradient (Start Stop)', '#FFFFFF', DESIGN_TOKENS.gradients.emerald.start, false),
    auditContrast('White Text on Emerald Gradient (Middle Stop)', '#FFFFFF', DESIGN_TOKENS.gradients.emerald.middle, false),
    auditContrast('White Text on Emerald Gradient (End Stop)', '#FFFFFF', DESIGN_TOKENS.gradients.emerald.end, false),
    auditContrast('White Text on Cyan Gradient (Start Stop)', '#FFFFFF', DESIGN_TOKENS.gradients.cyan.start, false),
    auditContrast('White Text on Cyan Gradient (Middle Stop)', '#FFFFFF', DESIGN_TOKENS.gradients.cyan.middle, false),
    auditContrast('White Text on Cyan Gradient (End Stop)', '#FFFFFF', DESIGN_TOKENS.gradients.cyan.end, false),
    auditContrast('White Text on Orange-Red Gradient (Start Stop)', '#FFFFFF', DESIGN_TOKENS.gradients.orangeRed.start, false),
    auditContrast('White Text on Orange-Red Gradient (Middle Stop)', '#FFFFFF', DESIGN_TOKENS.gradients.orangeRed.middle, false),
    auditContrast('White Text on Orange-Red Gradient (End Stop)', '#FFFFFF', DESIGN_TOKENS.gradients.orangeRed.end, false),
    auditContrast('White Text on Amber Gradient (Start Stop)', '#FFFFFF', DESIGN_TOKENS.gradients.amber.start, false),
    auditContrast('White Text on Amber Gradient (Middle Stop)', '#FFFFFF', DESIGN_TOKENS.gradients.amber.middle, false),
    auditContrast('White Text on Amber Gradient (End Stop)', '#FFFFFF', DESIGN_TOKENS.gradients.amber.end, false),
    auditContrast('Dark Page Text (Normal)', DESIGN_TOKENS.text.darkPage, DESIGN_TOKENS.surfaces.darkPageBg, false),
    auditContrast('Dark Card Text (Primary)', DESIGN_TOKENS.text.darkPage, DESIGN_TOKENS.surfaces.darkCardBg, false),
    auditContrast('Dark Card Muted Text', DESIGN_TOKENS.text.darkMuted, DESIGN_TOKENS.surfaces.darkCardBg, false),
    auditContrast('UI Focus Ring (Light)', DESIGN_TOKENS.focusRings.light, DESIGN_TOKENS.surfaces.lightCardBg, true),
    auditContrast('UI Focus Ring (Dark)', DESIGN_TOKENS.focusRings.dark, DESIGN_TOKENS.surfaces.darkCardBg, true),
  ];

  const lines = [
    '| Element / Color Pairing | Foreground Hex | Background Hex | Measured Ratio | WCAG AA Status |',
    '| :--- | :--- | :--- | :--- | :--- |',
  ];

  for (const a of audits) {
    const status = a.passes ? `PASS (${a.level})` : 'FAIL';
    lines.push(`| **${a.element}** | \`${a.fgHex}\` | \`${a.bgHex}\` | **${a.formattedRatio}** | ${status} |`);
  }

  return lines.join('\n');
}

