# UI Kit Builder - Figma Plugin

A Figma plugin that generates a complete UI Kit through a wizard interface. Create color styles, typography, and components in your Figma file with just a few clicks.

## Features

- **Pack Selection**: Choose from Starter, Intermediate, or Pro packs
- **Color Palettes**: Use your own color, generate harmonic palettes, or use presets (Material 3, Tailwind, Apple, Fluent, Pastel)
- **Typography**: Mobile-first or Web-first scales with customizable fonts
- **Components**: Button, Input, Card, Checkbox, Switch
- **Structure**: Optionally create organized pages and frames

## Project Structure

```
plugin-figma/
├── manifest.json           # Figma plugin manifest
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript config for UI
├── tsconfig.main.json      # TypeScript config for main
├── vite.config.ts          # Vite configuration
├── scripts/
│   └── build-main.js       # esbuild script for main code
├── src/
│   ├── data/
│   │   ├── packs.json      # Pack definitions
│   │   ├── palettes.json   # Color presets
│   │   └── typography.json # Typography scales
│   ├── main/
│   │   ├── index.ts        # Plugin entry point
│   │   ├── generators/
│   │   │   ├── colors.ts   # Color style generator
│   │   │   ├── typography.ts # Text style generator
│   │   │   ├── components.ts # Component generator
│   │   │   └── structure.ts  # Page structure generator
│   │   └── utils/
│   │       └── color.ts    # Color utilities (hex/rgb/hsl)
│   └── ui/
│       ├── index.html      # UI entry HTML
│       ├── main.tsx        # React entry
│       ├── App.tsx         # Main App component
│       ├── styles.css      # UI styles
│       ├── types.ts        # TypeScript types
│       └── steps/
│           ├── StepPack.tsx
│           ├── StepColors.tsx
│           ├── StepTypography.tsx
│           ├── StepComponents.tsx
│           ├── StepStructure.tsx
│           └── StepSummary.tsx
└── dist/                   # Build output (generated)
    ├── main.js
    └── ui.html
```

## Prerequisites

- Node.js 18+
- npm or yarn
- Figma Desktop app

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd plugin-figma
```

2. Install dependencies:
```bash
npm install
```

## Development

### Start development mode (with hot reload):

```bash
npm run dev
```

This runs both UI and main code watchers concurrently.

### Build for production:

```bash
npm run build
```

### Other commands:

```bash
npm run lint        # Run ESLint
npm run lint:fix    # Fix ESLint issues
npm run format      # Format with Prettier
```

## Linking the Plugin in Figma

1. Open Figma Desktop
2. Go to **Plugins** > **Development** > **Import plugin from manifest...**
3. Navigate to your project folder and select `manifest.json`
4. The plugin will appear in your Plugins menu

### Running the Plugin

1. Open any Figma file
2. Go to **Plugins** > **Development** > **UI Kit Builder**
3. Follow the wizard steps to configure your UI Kit
4. Click "Generate UI Kit" to create all styles and components

## Generated Assets

### Color Styles
- `color/primary/50` through `color/primary/900`
- `color/secondary/50` through `color/secondary/900`
- `color/neutral/50` through `color/neutral/900`
- `color/text/primary`, `color/text/secondary`, `color/text/disabled`, `color/text/inverse`
- `color/background/default`, `color/background/subtle`, `color/background/muted`
- `color/border/default`, `color/border/strong`

### Text Styles
- `typography/h1`, `typography/h2`, `typography/h3`
- `typography/bodyL`, `typography/bodyS`
- `typography/caption`

### Components
- `component/button/primary`
- `component/input/default`
- `component/card/default`
- `component/checkbox/default`
- `component/switch/default`

## Font Fallback

If a selected font is not available in Figma, the plugin will automatically fall back to Inter.

## Troubleshooting

### Plugin doesn't appear in Figma
- Ensure you've selected the correct `manifest.json` file
- Check that `dist/main.js` and `dist/ui.html` exist (run `npm run build`)

### Build errors
- Run `npm install` to ensure all dependencies are installed
- Check Node.js version (18+ required)

### Components not appearing in Assets
- Components are created on the current page
- Look for them in the Assets panel under "Local components"

## Tech Stack

- **UI**: React 18 + TypeScript + Vite
- **Main**: TypeScript + esbuild
- **Styling**: Plain CSS
- **Linting**: ESLint + Prettier

## License

MIT
