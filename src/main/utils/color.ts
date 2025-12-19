/**
 * Color utility functions for hex/rgb/hsl conversions
 */

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

/**
 * Validates a hex color string
 */
export function isValidHex(hex: string): boolean {
  const regex = /^#?([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
  return regex.test(hex);
}

/**
 * Normalizes hex to 6 digits with #
 */
export function normalizeHex(hex: string): string {
  let normalized = hex.replace('#', '');
  if (normalized.length === 3) {
    normalized = normalized
      .split('')
      .map((c) => c + c)
      .join('');
  }
  return '#' + normalized.toUpperCase();
}

/**
 * Converts hex to RGB (0-255)
 */
export function hexToRgb(hex: string): RGB {
  const normalized = normalizeHex(hex).replace('#', '');
  return {
    r: parseInt(normalized.substring(0, 2), 16),
    g: parseInt(normalized.substring(2, 4), 16),
    b: parseInt(normalized.substring(4, 6), 16),
  };
}

/**
 * Converts RGB (0-255) to Figma RGB (0-1)
 */
export function rgbToFigma(rgb: RGB): RGB {
  return {
    r: clamp(rgb.r / 255, 0, 1),
    g: clamp(rgb.g / 255, 0, 1),
    b: clamp(rgb.b / 255, 0, 1),
  };
}

/**
 * Converts hex to Figma RGB (0-1)
 */
export function hexToFigmaRgb(hex: string): RGB {
  return rgbToFigma(hexToRgb(hex));
}

/**
 * Converts RGB to HSL
 */
export function rgbToHsl(rgb: RGB): HSL {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/**
 * Converts HSL to RGB
 */
export function hslToRgb(hsl: HSL): RGB {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  };
}

/**
 * Converts RGB to Hex
 */
export function rgbToHex(rgb: RGB): string {
  const toHex = (n: number) => {
    const hex = clamp(Math.round(n), 0, 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return '#' + toHex(rgb.r) + toHex(rgb.g) + toHex(rgb.b);
}

/**
 * Clamps a number between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Generates a monochromatic palette from a base color
 */
export function generateMonochromaticPalette(baseHex: string): Record<string, string> {
  const rgb = hexToRgb(baseHex);
  const hsl = rgbToHsl(rgb);

  const shades: Record<string, string> = {};
  const levels = [
    { key: '50', l: 97 },
    { key: '100', l: 94 },
    { key: '200', l: 86 },
    { key: '300', l: 74 },
    { key: '400', l: 60 },
    { key: '500', l: 48 },
    { key: '600', l: 40 },
    { key: '700', l: 32 },
    { key: '800', l: 24 },
    { key: '900', l: 15 },
  ];

  for (const level of levels) {
    const newHsl = { ...hsl, l: level.l };
    const newRgb = hslToRgb(newHsl);
    shades[level.key] = rgbToHex(newRgb);
  }

  return shades;
}

/**
 * Gets the complementary color (opposite on color wheel)
 */
export function getComplementaryColor(hex: string): string {
  const rgb = hexToRgb(hex);
  const hsl = rgbToHsl(rgb);
  const complementaryHsl = { ...hsl, h: (hsl.h + 180) % 360 };
  const complementaryRgb = hslToRgb(complementaryHsl);
  return rgbToHex(complementaryRgb);
}

/**
 * Generates a neutral palette (grayscale with slight tint from base color)
 */
export function generateNeutralPalette(baseHex: string): Record<string, string> {
  const rgb = hexToRgb(baseHex);
  const hsl = rgbToHsl(rgb);

  const shades: Record<string, string> = {};
  const levels = [
    { key: '50', l: 98 },
    { key: '100', l: 96 },
    { key: '200', l: 92 },
    { key: '300', l: 85 },
    { key: '400', l: 70 },
    { key: '500', l: 55 },
    { key: '600', l: 42 },
    { key: '700', l: 32 },
    { key: '800', l: 22 },
    { key: '900', l: 12 },
  ];

  for (const level of levels) {
    // Reduce saturation for neutral colors (slight tint from base)
    const newHsl = { h: hsl.h, s: Math.max(5, hsl.s * 0.1), l: level.l };
    const newRgb = hslToRgb(newHsl);
    shades[level.key] = rgbToHex(newRgb);
  }

  return shades;
}

/**
 * Generates a complete color palette from a base color
 */
export function generateHarmonicPalette(
  baseHex: string,
  mode: 'monochromatic' | 'complementary' | 'analogous' = 'monochromatic'
): {
  primary: Record<string, string>;
  secondary: Record<string, string>;
  neutral: Record<string, string>;
} {
  const primary = generateMonochromaticPalette(baseHex);

  let secondaryBase: string;
  switch (mode) {
    case 'complementary':
      secondaryBase = getComplementaryColor(baseHex);
      break;
    case 'analogous': {
      const rgb = hexToRgb(baseHex);
      const hsl = rgbToHsl(rgb);
      const analogousHsl = { ...hsl, h: (hsl.h + 30) % 360 };
      secondaryBase = rgbToHex(hslToRgb(analogousHsl));
      break;
    }
    default:
      // For monochromatic, shift hue slightly
      const rgb = hexToRgb(baseHex);
      const hsl = rgbToHsl(rgb);
      const shiftedHsl = { ...hsl, h: (hsl.h + 15) % 360 };
      secondaryBase = rgbToHex(hslToRgb(shiftedHsl));
  }

  const secondary = generateMonochromaticPalette(secondaryBase);
  const neutral = generateNeutralPalette(baseHex);

  return { primary, secondary, neutral };
}
