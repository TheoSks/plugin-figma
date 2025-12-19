import { existsSync, renameSync, mkdirSync, rmSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(__dirname, '..', 'dist');

// Ensure dist directory exists
if (!existsSync(distDir)) {
  mkdirSync(distDir, { recursive: true });
}

// Check for the built HTML file in various possible locations
const possiblePaths = [
  resolve(distDir, 'src/ui/index.html'),
  resolve(distDir, 'index.html'),
];

let sourceHtml = null;
for (const path of possiblePaths) {
  if (existsSync(path)) {
    sourceHtml = path;
    break;
  }
}

if (sourceHtml) {
  const targetPath = resolve(distDir, 'ui.html');

  // If source and target are different, rename
  if (sourceHtml !== targetPath) {
    renameSync(sourceHtml, targetPath);
  }

  console.log('✓ UI build complete: dist/ui.html');

  // Clean up empty directories
  const srcUiDir = resolve(distDir, 'src/ui');
  const srcDir = resolve(distDir, 'src');

  try {
    if (existsSync(srcUiDir)) rmSync(srcUiDir, { recursive: true });
    if (existsSync(srcDir)) rmSync(srcDir, { recursive: true });
  } catch {
    // Ignore cleanup errors
  }
} else {
  console.log('✓ UI build complete (ui.html already in place)');
}
