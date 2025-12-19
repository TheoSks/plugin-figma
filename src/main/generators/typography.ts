/**
 * Typography styles generator for Figma
 */

import typographyData from '../../data/typography.json';

export interface TypographyConfig {
  device: 'mobile' | 'web';
  fontFamily: string;
  customFontFamily?: string;
}

interface TextStyleDef {
  name: string;
  fontSize: number;
  fontWeight: number;
  lineHeight: number;
}

const FALLBACK_FONT = 'Inter';

/**
 * Checks if a font family is available in Figma
 */
async function isFontAvailable(family: string, style: string = 'Regular'): Promise<boolean> {
  try {
    await figma.loadFontAsync({ family, style });
    return true;
  } catch {
    return false;
  }
}

/**
 * Gets the font style name from weight
 */
function getFontStyleFromWeight(weight: number): string {
  const weightMap: Record<number, string> = {
    400: 'Regular',
    500: 'Medium',
    600: 'SemiBold',
    700: 'Bold',
  };
  return weightMap[weight] || 'Regular';
}

/**
 * Loads font with fallback
 */
async function loadFontWithFallback(
  family: string,
  weight: number
): Promise<{ family: string; style: string }> {
  const style = getFontStyleFromWeight(weight);

  // Try requested font
  if (await isFontAvailable(family, style)) {
    return { family, style };
  }

  // Try with Regular style for requested family
  if (style !== 'Regular' && (await isFontAvailable(family, 'Regular'))) {
    figma.notify(`Font style "${style}" not available, using Regular`, { timeout: 2000 });
    return { family, style: 'Regular' };
  }

  // Fall back to Inter
  figma.notify(`Font "${family}" not available, using ${FALLBACK_FONT}`, { timeout: 2000 });
  if (await isFontAvailable(FALLBACK_FONT, style)) {
    return { family: FALLBACK_FONT, style };
  }

  // Ultimate fallback
  await figma.loadFontAsync({ family: FALLBACK_FONT, style: 'Regular' });
  return { family: FALLBACK_FONT, style: 'Regular' };
}

/**
 * Generates typography text styles in Figma
 */
export async function generateTypographyStyles(config: TypographyConfig): Promise<number> {
  const scale = typographyData.scales[config.device];
  if (!scale) {
    throw new Error(`Invalid device type: ${config.device}`);
  }

  // Determine the font family to use
  let fontFamily = config.fontFamily;
  if (config.fontFamily === 'custom' && config.customFontFamily) {
    fontFamily = config.customFontFamily;
  } else if (config.fontFamily === 'custom') {
    fontFamily = FALLBACK_FONT;
  }

  let styleCount = 0;
  const styles = scale.styles as Record<string, TextStyleDef>;

  for (const [key, styleDef] of Object.entries(styles)) {
    try {
      await createTextStyle(
        `typography/${key}`,
        fontFamily,
        styleDef.fontSize,
        styleDef.fontWeight,
        styleDef.lineHeight
      );
      styleCount++;
    } catch (error) {
      console.error(`Error creating text style ${key}:`, error);
      figma.notify(`Error creating style: ${key}`, { error: true, timeout: 2000 });
    }
  }

  return styleCount;
}

/**
 * Creates a text style in Figma
 */
async function createTextStyle(
  name: string,
  fontFamily: string,
  fontSize: number,
  fontWeight: number,
  lineHeightPercent: number
): Promise<TextStyle> {
  // Check if style already exists
  const existingStyles = figma.getLocalTextStyles();
  const existing = existingStyles.find((s) => s.name === name);

  const font = await loadFontWithFallback(fontFamily, fontWeight);

  if (existing) {
    // Update existing style
    existing.fontSize = fontSize;
    existing.fontName = font;
    existing.lineHeight = { unit: 'PERCENT', value: lineHeightPercent };
    return existing;
  }

  // Create new style
  const style = figma.createTextStyle();
  style.name = name;
  style.fontSize = fontSize;
  style.fontName = font;
  style.lineHeight = { unit: 'PERCENT', value: lineHeightPercent };

  return style;
}

/**
 * Gets a text style by name
 */
export function getTextStyleByName(name: string): TextStyle | undefined {
  const styles = figma.getLocalTextStyles();
  return styles.find((s) => s.name === name);
}
