/**
 * Components generator for Figma
 */

import { getPaintStyleByName } from './colors';
import { getTextStyleByName } from './typography';

export type ComponentType = 'button' | 'input' | 'card' | 'checkbox' | 'switch';

export interface ComponentsConfig {
  components: ComponentType[];
}

const FALLBACK_FONT = { family: 'Inter', style: 'Regular' };

/**
 * Generates selected components in Figma
 */
export async function generateComponents(config: ComponentsConfig): Promise<number> {
  let componentCount = 0;

  // Load fallback font first
  try {
    await figma.loadFontAsync(FALLBACK_FONT);
  } catch {
    console.error('Could not load Inter font');
  }

  for (const componentType of config.components) {
    try {
      await createComponent(componentType);
      componentCount++;
    } catch (error) {
      console.error(`Error creating component ${componentType}:`, error);
      figma.notify(`Error creating: ${componentType}`, { error: true, timeout: 2000 });
    }
  }

  return componentCount;
}

/**
 * Creates a component based on type
 */
async function createComponent(type: ComponentType): Promise<ComponentNode> {
  switch (type) {
    case 'button':
      return createButtonComponent();
    case 'input':
      return createInputComponent();
    case 'card':
      return createCardComponent();
    case 'checkbox':
      return createCheckboxComponent();
    case 'switch':
      return createSwitchComponent();
    default:
      throw new Error(`Unknown component type: ${type}`);
  }
}

/**
 * Gets fill from paint style or returns default
 */
function getFillFromStyle(styleName: string, defaultColor: RGB): Paint[] {
  const style = getPaintStyleByName(styleName);
  if (style && style.paints.length > 0) {
    return style.paints as Paint[];
  }
  return [{ type: 'SOLID', color: defaultColor }];
}

/**
 * Creates a Button component
 */
async function createButtonComponent(): Promise<ComponentNode> {
  const component = figma.createComponent();
  component.name = 'component/button/primary';

  // Set up auto-layout
  component.layoutMode = 'HORIZONTAL';
  component.primaryAxisAlignItems = 'CENTER';
  component.counterAxisAlignItems = 'CENTER';
  component.paddingLeft = 16;
  component.paddingRight = 16;
  component.paddingTop = 12;
  component.paddingBottom = 12;
  component.itemSpacing = 8;
  component.cornerRadius = 8;

  // Apply fill
  component.fills = getFillFromStyle('color/primary/500', { r: 0.23, g: 0.51, b: 0.96 });

  // Create text
  const text = figma.createText();
  try {
    const textStyle = getTextStyleByName('typography/bodyS');
    if (textStyle) {
      await figma.loadFontAsync(textStyle.fontName as FontName);
      text.fontName = textStyle.fontName as FontName;
      text.fontSize = textStyle.fontSize;
    } else {
      await figma.loadFontAsync(FALLBACK_FONT);
      text.fontName = FALLBACK_FONT;
      text.fontSize = 14;
    }
  } catch {
    text.fontName = FALLBACK_FONT;
    text.fontSize = 14;
  }

  text.characters = 'Button';
  text.fills = getFillFromStyle('color/text/inverse', { r: 1, g: 1, b: 1 });

  component.appendChild(text);

  // Resize to hug contents
  component.primaryAxisSizingMode = 'AUTO';
  component.counterAxisSizingMode = 'AUTO';

  return component;
}

/**
 * Creates an Input component
 */
async function createInputComponent(): Promise<ComponentNode> {
  const component = figma.createComponent();
  component.name = 'component/input/default';

  // Set up auto-layout
  component.layoutMode = 'HORIZONTAL';
  component.primaryAxisAlignItems = 'MIN';
  component.counterAxisAlignItems = 'CENTER';
  component.paddingLeft = 12;
  component.paddingRight = 12;
  component.paddingTop = 10;
  component.paddingBottom = 10;
  component.cornerRadius = 6;
  component.resize(280, 44);

  // Apply fill and stroke
  component.fills = getFillFromStyle('color/background/default', { r: 1, g: 1, b: 1 });
  component.strokes = getFillFromStyle('color/border/default', { r: 0.82, g: 0.85, b: 0.88 });
  component.strokeWeight = 1;

  // Create placeholder text
  const placeholder = figma.createText();
  try {
    const textStyle = getTextStyleByName('typography/bodyS');
    if (textStyle) {
      await figma.loadFontAsync(textStyle.fontName as FontName);
      placeholder.fontName = textStyle.fontName as FontName;
      placeholder.fontSize = textStyle.fontSize;
    } else {
      await figma.loadFontAsync(FALLBACK_FONT);
      placeholder.fontName = FALLBACK_FONT;
      placeholder.fontSize = 14;
    }
  } catch {
    placeholder.fontName = FALLBACK_FONT;
    placeholder.fontSize = 14;
  }

  placeholder.characters = 'Placeholder text';
  placeholder.fills = getFillFromStyle('color/text/disabled', { r: 0.6, g: 0.6, b: 0.6 });
  placeholder.layoutGrow = 1;

  component.appendChild(placeholder);

  return component;
}

/**
 * Creates a Card component
 */
async function createCardComponent(): Promise<ComponentNode> {
  const component = figma.createComponent();
  component.name = 'component/card/default';

  // Set up auto-layout
  component.layoutMode = 'VERTICAL';
  component.primaryAxisAlignItems = 'MIN';
  component.counterAxisAlignItems = 'MIN';
  component.paddingLeft = 16;
  component.paddingRight = 16;
  component.paddingTop = 16;
  component.paddingBottom = 16;
  component.itemSpacing = 12;
  component.cornerRadius = 12;
  component.resize(320, 180);

  // Apply fill
  component.fills = getFillFromStyle('color/background/default', { r: 1, g: 1, b: 1 });

  // Apply shadow
  component.effects = [
    {
      type: 'DROP_SHADOW',
      color: { r: 0, g: 0, b: 0, a: 0.08 },
      offset: { x: 0, y: 4 },
      radius: 12,
      spread: 0,
      visible: true,
      blendMode: 'NORMAL',
    },
  ];

  // Create title
  const title = figma.createText();
  try {
    const textStyle = getTextStyleByName('typography/h3');
    if (textStyle) {
      await figma.loadFontAsync(textStyle.fontName as FontName);
      title.fontName = textStyle.fontName as FontName;
      title.fontSize = textStyle.fontSize;
    } else {
      await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });
      title.fontName = { family: 'Inter', style: 'Bold' };
      title.fontSize = 20;
    }
  } catch {
    title.fontName = FALLBACK_FONT;
    title.fontSize = 20;
  }

  title.characters = 'Card Title';
  title.fills = getFillFromStyle('color/text/primary', { r: 0.07, g: 0.09, b: 0.15 });

  component.appendChild(title);

  // Create description
  const description = figma.createText();
  try {
    await figma.loadFontAsync(FALLBACK_FONT);
    description.fontName = FALLBACK_FONT;
    description.fontSize = 14;
  } catch {
    // Already tried loading fallback
  }

  description.characters = 'Card description goes here. This is a sample text.';
  description.fills = getFillFromStyle('color/text/secondary', { r: 0.4, g: 0.4, b: 0.4 });
  description.resize(288, description.height);
  description.textAutoResize = 'HEIGHT';

  component.appendChild(description);

  return component;
}

/**
 * Creates a Checkbox component
 */
async function createCheckboxComponent(): Promise<ComponentNode> {
  const component = figma.createComponent();
  component.name = 'component/checkbox/default';

  // Set up auto-layout
  component.layoutMode = 'HORIZONTAL';
  component.primaryAxisAlignItems = 'MIN';
  component.counterAxisAlignItems = 'CENTER';
  component.itemSpacing = 8;

  // Create checkbox box
  const box = figma.createFrame();
  box.name = 'box';
  box.resize(20, 20);
  box.cornerRadius = 4;
  box.fills = getFillFromStyle('color/background/default', { r: 1, g: 1, b: 1 });
  box.strokes = getFillFromStyle('color/border/strong', { r: 0.7, g: 0.73, b: 0.76 });
  box.strokeWeight = 2;

  // Create checkmark (simple line representation)
  const checkmark = figma.createVector();
  checkmark.name = 'checkmark';

  // Create checkmark path
  checkmark.vectorPaths = [
    {
      windingRule: 'NONZERO',
      data: 'M 4 10 L 8 14 L 16 6',
    },
  ];
  checkmark.resize(20, 20);
  checkmark.strokes = getFillFromStyle('color/primary/500', { r: 0.23, g: 0.51, b: 0.96 });
  checkmark.strokeWeight = 2;
  checkmark.strokeCap = 'ROUND';
  checkmark.strokeJoin = 'ROUND';
  checkmark.fills = [];

  box.appendChild(checkmark);

  component.appendChild(box);

  // Create label
  const label = figma.createText();
  try {
    await figma.loadFontAsync(FALLBACK_FONT);
    label.fontName = FALLBACK_FONT;
    label.fontSize = 14;
  } catch {
    // Already tried loading fallback
  }

  label.characters = 'Checkbox label';
  label.fills = getFillFromStyle('color/text/primary', { r: 0.07, g: 0.09, b: 0.15 });

  component.appendChild(label);

  // Resize to hug contents
  component.primaryAxisSizingMode = 'AUTO';
  component.counterAxisSizingMode = 'AUTO';

  return component;
}

/**
 * Creates a Switch component
 */
async function createSwitchComponent(): Promise<ComponentNode> {
  const component = figma.createComponent();
  component.name = 'component/switch/default';

  // Set up auto-layout
  component.layoutMode = 'HORIZONTAL';
  component.primaryAxisAlignItems = 'MIN';
  component.counterAxisAlignItems = 'CENTER';
  component.itemSpacing = 8;

  // Create track (pill)
  const track = figma.createFrame();
  track.name = 'track';
  track.resize(44, 24);
  track.cornerRadius = 12;
  track.fills = getFillFromStyle('color/primary/500', { r: 0.23, g: 0.51, b: 0.96 });

  // Set up track auto-layout for knob positioning
  track.layoutMode = 'HORIZONTAL';
  track.primaryAxisAlignItems = 'MAX';
  track.counterAxisAlignItems = 'CENTER';
  track.paddingLeft = 2;
  track.paddingRight = 2;
  track.paddingTop = 2;
  track.paddingBottom = 2;

  // Create knob
  const knob = figma.createEllipse();
  knob.name = 'knob';
  knob.resize(20, 20);
  knob.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
  knob.effects = [
    {
      type: 'DROP_SHADOW',
      color: { r: 0, g: 0, b: 0, a: 0.15 },
      offset: { x: 0, y: 2 },
      radius: 4,
      spread: 0,
      visible: true,
      blendMode: 'NORMAL',
    },
  ];

  track.appendChild(knob);
  component.appendChild(track);

  // Create label
  const label = figma.createText();
  try {
    await figma.loadFontAsync(FALLBACK_FONT);
    label.fontName = FALLBACK_FONT;
    label.fontSize = 14;
  } catch {
    // Already tried loading fallback
  }

  label.characters = 'Switch label';
  label.fills = getFillFromStyle('color/text/primary', { r: 0.07, g: 0.09, b: 0.15 });

  component.appendChild(label);

  // Resize to hug contents
  component.primaryAxisSizingMode = 'AUTO';
  component.counterAxisSizingMode = 'AUTO';

  return component;
}
