/**
 * Structure generator for Figma (pages and frames)
 */

export interface StructureConfig {
  createStructure: boolean;
}

interface PageConfig {
  name: string;
  frames: FrameConfig[];
}

interface FrameConfig {
  name: string;
  width: number;
  height: number;
}

const PAGES_CONFIG: PageConfig[] = [
  {
    name: 'UI Kit',
    frames: [
      { name: 'Overview', width: 1440, height: 900 },
    ],
  },
  {
    name: 'Styles',
    frames: [
      { name: 'Colors', width: 1440, height: 900 },
      { name: 'Typography', width: 1440, height: 900 },
    ],
  },
  {
    name: 'Components',
    frames: [
      { name: 'Buttons', width: 1440, height: 900 },
      { name: 'Inputs', width: 1440, height: 900 },
      { name: 'Cards', width: 1440, height: 900 },
      { name: 'Controls', width: 1440, height: 900 },
    ],
  },
];

/**
 * Generates the page and frame structure
 */
export async function generateStructure(config: StructureConfig): Promise<number> {
  if (!config.createStructure) {
    return 0;
  }

  let pageCount = 0;

  for (const pageConfig of PAGES_CONFIG) {
    try {
      await createPage(pageConfig);
      pageCount++;
    } catch (error) {
      console.error(`Error creating page ${pageConfig.name}:`, error);
      figma.notify(`Error creating page: ${pageConfig.name}`, { error: true, timeout: 2000 });
    }
  }

  return pageCount;
}

/**
 * Creates a page with frames
 */
async function createPage(config: PageConfig): Promise<PageNode> {
  // Check if page already exists
  let page = figma.root.children.find((p) => p.name === config.name);

  if (!page) {
    page = figma.createPage();
    page.name = config.name;
  }

  // Create frames within the page
  let xOffset = 0;
  const gap = 100;

  for (const frameConfig of config.frames) {
    await createFrame(page, frameConfig, xOffset);
    xOffset += frameConfig.width + gap;
  }

  return page;
}

/**
 * Creates a frame within a page
 */
async function createFrame(page: PageNode, config: FrameConfig, xOffset: number): Promise<FrameNode> {
  // Check if frame already exists
  const existingFrame = page.children.find(
    (node) => node.type === 'FRAME' && node.name === config.name
  ) as FrameNode | undefined;

  if (existingFrame) {
    return existingFrame;
  }

  // Temporarily switch to page to create frame
  const currentPage = figma.currentPage;
  figma.currentPage = page;

  const frame = figma.createFrame();
  frame.name = config.name;
  frame.resize(config.width, config.height);
  frame.x = xOffset;
  frame.y = 0;

  // Apply subtle background
  frame.fills = [{ type: 'SOLID', color: { r: 0.98, g: 0.98, b: 0.99 } }];

  // Add title text
  try {
    await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });

    const title = figma.createText();
    title.fontName = { family: 'Inter', style: 'Bold' };
    title.fontSize = 32;
    title.characters = config.name;
    title.fills = [{ type: 'SOLID', color: { r: 0.07, g: 0.09, b: 0.15 } }];
    title.x = 64;
    title.y = 64;

    frame.appendChild(title);
  } catch (error) {
    console.error('Could not add title text:', error);
  }

  // Switch back to original page
  figma.currentPage = currentPage;

  return frame;
}

/**
 * Moves generated styles preview to structure frames
 */
export async function populateStylesFrame(): Promise<void> {
  const stylesPage = figma.root.children.find((p) => p.name === 'Styles');
  if (!stylesPage) return;

  const colorsFrame = stylesPage.children.find(
    (node) => node.type === 'FRAME' && node.name === 'Colors'
  ) as FrameNode | undefined;

  if (!colorsFrame) return;

  // Create color swatches preview
  try {
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });

    const paintStyles = figma.getLocalPaintStyles();
    const primaryStyles = paintStyles.filter((s) => s.name.startsWith('color/primary/'));

    let yOffset = 140;

    // Create a container for swatches
    const swatchContainer = figma.createFrame();
    swatchContainer.name = 'Color Swatches';
    swatchContainer.layoutMode = 'HORIZONTAL';
    swatchContainer.itemSpacing = 8;
    swatchContainer.x = 64;
    swatchContainer.y = yOffset;
    swatchContainer.fills = [];

    for (const style of primaryStyles.slice(0, 10)) {
      const swatch = figma.createFrame();
      swatch.name = style.name.split('/').pop() || 'swatch';
      swatch.resize(48, 48);
      swatch.cornerRadius = 8;
      swatch.fills = style.paints as Paint[];

      swatchContainer.appendChild(swatch);
    }

    swatchContainer.primaryAxisSizingMode = 'AUTO';
    swatchContainer.counterAxisSizingMode = 'AUTO';

    colorsFrame.appendChild(swatchContainer);
  } catch (error) {
    console.error('Could not populate colors frame:', error);
  }
}

/**
 * Moves generated components to structure frames
 */
export async function populateComponentsFrame(): Promise<void> {
  const componentsPage = figma.root.children.find((p) => p.name === 'Components');
  if (!componentsPage) return;

  // Get all component nodes from current page
  const currentPage = figma.currentPage;
  const componentNodes = currentPage.children.filter(
    (node) => node.type === 'COMPONENT' && node.name.startsWith('component/')
  ) as ComponentNode[];

  // Group components by type
  const buttonComponents = componentNodes.filter((c) => c.name.includes('/button/'));
  const inputComponents = componentNodes.filter((c) => c.name.includes('/input/'));
  const cardComponents = componentNodes.filter((c) => c.name.includes('/card/'));
  const controlComponents = componentNodes.filter(
    (c) => c.name.includes('/checkbox/') || c.name.includes('/switch/')
  );

  // Move to respective frames
  await moveComponentsToFrame(componentsPage, 'Buttons', buttonComponents);
  await moveComponentsToFrame(componentsPage, 'Inputs', inputComponents);
  await moveComponentsToFrame(componentsPage, 'Cards', cardComponents);
  await moveComponentsToFrame(componentsPage, 'Controls', controlComponents);
}

/**
 * Moves components to a specific frame
 */
async function moveComponentsToFrame(
  page: PageNode,
  frameName: string,
  components: ComponentNode[]
): Promise<void> {
  if (components.length === 0) return;

  const frame = page.children.find(
    (node) => node.type === 'FRAME' && node.name === frameName
  ) as FrameNode | undefined;

  if (!frame) return;

  let xOffset = 64;
  let yOffset = 140;
  const gap = 24;

  for (const component of components) {
    // Clone component to the frame
    const clone = component.clone();
    clone.x = xOffset;
    clone.y = yOffset;
    frame.appendChild(clone);

    xOffset += clone.width + gap;

    // Wrap to next line if needed
    if (xOffset > frame.width - 100) {
      xOffset = 64;
      yOffset += 80;
    }
  }
}
