/**
 * Main entry point for the Figma plugin
 * Handles communication with UI and orchestrates generation
 */

import { generateColorStyles, ColorConfig } from './generators/colors';
import { generateTypographyStyles, TypographyConfig } from './generators/typography';
import { generateComponents, ComponentsConfig, ComponentType } from './generators/components';
import {
  generateStructure,
  StructureConfig,
  populateStylesFrame,
  populateComponentsFrame,
} from './generators/structure';
import palettesData from '../data/palettes.json';

// Message types from UI
interface GenerateMessage {
  type: 'GENERATE';
  payload: GenerationPayload;
}

interface GenerationPayload {
  pack: 'starter' | 'intermediate' | 'pro';
  colors: {
    mode: 'custom' | 'harmonic' | 'preset';
    customHex?: string;
    harmonicMode?: 'monochromatic' | 'complementary' | 'analogous';
    presetId?: string;
  };
  typography: {
    device: 'mobile' | 'web';
    fontFamily: string;
    customFontFamily?: string;
  };
  components: ComponentType[];
  structure: {
    createStructure: boolean;
  };
}

type PluginMessage = GenerateMessage | { type: 'CANCEL' };

// Initialize plugin
figma.showUI(__html__, {
  width: 480,
  height: 640,
  title: 'UI Kit Builder',
});

// Handle messages from UI
figma.ui.onmessage = async (msg: PluginMessage) => {
  if (msg.type === 'CANCEL') {
    figma.closePlugin();
    return;
  }

  if (msg.type === 'GENERATE') {
    await handleGenerate(msg.payload);
  }
};

/**
 * Main generation handler
 */
async function handleGenerate(payload: GenerationPayload): Promise<void> {
  const results = {
    colorStyles: 0,
    textStyles: 0,
    components: 0,
    pages: 0,
  };

  try {
    // Send progress update
    sendProgress('Generating color styles...', 10);

    // Generate colors
    const colorConfig = buildColorConfig(payload.colors);
    results.colorStyles = await generateColorStyles(colorConfig);
    sendProgress(`Created ${results.colorStyles} color styles`, 30);

    // Generate typography
    sendProgress('Generating typography styles...', 35);
    const typographyConfig: TypographyConfig = {
      device: payload.typography.device,
      fontFamily: payload.typography.fontFamily,
      customFontFamily: payload.typography.customFontFamily,
    };
    results.textStyles = await generateTypographyStyles(typographyConfig);
    sendProgress(`Created ${results.textStyles} text styles`, 50);

    // Generate components
    if (payload.components.length > 0) {
      sendProgress('Generating components...', 55);
      const componentsConfig: ComponentsConfig = {
        components: payload.components,
      };
      results.components = await generateComponents(componentsConfig);
      sendProgress(`Created ${results.components} components`, 75);
    }

    // Generate structure
    if (payload.structure.createStructure) {
      sendProgress('Creating page structure...', 80);
      const structureConfig: StructureConfig = {
        createStructure: true,
      };
      results.pages = await generateStructure(structureConfig);

      // Populate frames with content previews
      sendProgress('Populating structure...', 90);
      await populateStylesFrame();
      await populateComponentsFrame();
      sendProgress(`Created ${results.pages} pages`, 95);
    }

    // Complete
    sendDone(results);
    figma.notify('🎉 UI Kit generated successfully!', { timeout: 3000 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    console.error('Generation error:', error);
    sendError(errorMessage);
    figma.notify(`Error: ${errorMessage}`, { error: true });
  }
}

/**
 * Builds color configuration from payload
 */
function buildColorConfig(
  colorsPayload: GenerationPayload['colors']
): ColorConfig {
  if (colorsPayload.mode === 'preset' && colorsPayload.presetId) {
    const presets = palettesData.presets as Record<
      string,
      {
        primary: Record<string, string>;
        secondary: Record<string, string>;
        neutral: Record<string, string>;
      }
    >;
    const preset = presets[colorsPayload.presetId];

    if (!preset) {
      throw new Error(`Unknown preset: ${colorsPayload.presetId}`);
    }

    return {
      mode: 'preset',
      preset: {
        primary: preset.primary,
        secondary: preset.secondary,
        neutral: preset.neutral,
      },
    };
  }

  if (colorsPayload.mode === 'harmonic' && colorsPayload.customHex) {
    return {
      mode: 'harmonic',
      customHex: colorsPayload.customHex,
      harmonicMode: colorsPayload.harmonicMode || 'monochromatic',
    };
  }

  if (colorsPayload.mode === 'custom' && colorsPayload.customHex) {
    return {
      mode: 'custom',
      customHex: colorsPayload.customHex,
    };
  }

  throw new Error('Invalid color configuration');
}

/**
 * Sends progress update to UI
 */
function sendProgress(message: string, percent: number): void {
  figma.ui.postMessage({
    type: 'PROGRESS',
    message,
    percent,
  });
}

/**
 * Sends done message to UI
 */
function sendDone(results: {
  colorStyles: number;
  textStyles: number;
  components: number;
  pages: number;
}): void {
  figma.ui.postMessage({
    type: 'DONE',
    results,
  });
}

/**
 * Sends error message to UI
 */
function sendError(message: string): void {
  figma.ui.postMessage({
    type: 'ERROR',
    message,
  });
}
