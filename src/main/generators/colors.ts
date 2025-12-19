/**
 * Color styles generator for Figma
 */

import { hexToFigmaRgb, generateHarmonicPalette } from '../utils/color';

export interface ColorConfig {
  mode: 'custom' | 'harmonic' | 'preset';
  customHex?: string;
  harmonicMode?: 'monochromatic' | 'complementary' | 'analogous';
  preset?: {
    primary: Record<string, string>;
    secondary: Record<string, string>;
    neutral: Record<string, string>;
  };
}

interface GeneratedColors {
  primary: Record<string, string>;
  secondary: Record<string, string>;
  neutral: Record<string, string>;
}

/**
 * Generates color paint styles in Figma
 */
export async function generateColorStyles(config: ColorConfig): Promise<number> {
  let colors: GeneratedColors;

  try {
    if (config.mode === 'custom' && config.customHex) {
      colors = generateHarmonicPalette(config.customHex, 'monochromatic');
    } else if (config.mode === 'harmonic' && config.customHex) {
      colors = generateHarmonicPalette(config.customHex, config.harmonicMode || 'monochromatic');
    } else if (config.mode === 'preset' && config.preset) {
      colors = config.preset;
    } else {
      throw new Error('Invalid color configuration');
    }
  } catch (error) {
    figma.notify('Error generating color palette', { error: true });
    throw error;
  }

  let styleCount = 0;

  // Generate primary colors
  for (const [shade, hex] of Object.entries(colors.primary)) {
    await createPaintStyle(`color/primary/${shade}`, hex);
    styleCount++;
  }

  // Generate secondary colors
  for (const [shade, hex] of Object.entries(colors.secondary)) {
    await createPaintStyle(`color/secondary/${shade}`, hex);
    styleCount++;
  }

  // Generate neutral colors
  for (const [shade, hex] of Object.entries(colors.neutral)) {
    await createPaintStyle(`color/neutral/${shade}`, hex);
    styleCount++;
  }

  // Generate semantic colors
  await createPaintStyle('color/text/primary', colors.neutral['900']);
  styleCount++;
  await createPaintStyle('color/text/secondary', colors.neutral['600']);
  styleCount++;
  await createPaintStyle('color/text/disabled', colors.neutral['400']);
  styleCount++;
  await createPaintStyle('color/text/inverse', colors.neutral['50']);
  styleCount++;

  await createPaintStyle('color/background/default', colors.neutral['50']);
  styleCount++;
  await createPaintStyle('color/background/subtle', colors.neutral['100']);
  styleCount++;
  await createPaintStyle('color/background/muted', colors.neutral['200']);
  styleCount++;

  await createPaintStyle('color/border/default', colors.neutral['300']);
  styleCount++;
  await createPaintStyle('color/border/strong', colors.neutral['400']);
  styleCount++;

  return styleCount;
}

/**
 * Creates a paint style in Figma
 */
async function createPaintStyle(name: string, hex: string): Promise<PaintStyle> {
  // Check if style already exists
  const existingStyles = figma.getLocalPaintStyles();
  const existing = existingStyles.find((s) => s.name === name);

  if (existing) {
    // Update existing style
    const rgb = hexToFigmaRgb(hex);
    existing.paints = [
      {
        type: 'SOLID',
        color: { r: rgb.r, g: rgb.g, b: rgb.b },
      },
    ];
    return existing;
  }

  // Create new style
  const style = figma.createPaintStyle();
  style.name = name;

  const rgb = hexToFigmaRgb(hex);
  style.paints = [
    {
      type: 'SOLID',
      color: { r: rgb.r, g: rgb.g, b: rgb.b },
    },
  ];

  return style;
}

/**
 * Gets a paint style by name
 */
export function getPaintStyleByName(name: string): PaintStyle | undefined {
  const styles = figma.getLocalPaintStyles();
  return styles.find((s) => s.name === name);
}

/**
 * Gets the RGB value from a paint style
 */
export function getRgbFromPaintStyle(style: PaintStyle): RGB | null {
  const paint = style.paints[0];
  if (paint && paint.type === 'SOLID') {
    return paint.color;
  }
  return null;
}
