import { join } from 'node:path';
import { defineConfig } from 'vite';
import licenses from './src/legal/licenses.js';
import include from './vite-include.js';

export default defineConfig({
  root: 'src',
  base: './', // the build also works in a subdirectory
  plugins: [include(), licenses()],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    modulePreload: { polyfill: false }, // not needed, and no third-party code ends up in the site
    rolldownOptions: {
      input: ['index', 'legal/imprint', 'legal/privacy', 'legal/licenses'].map((page) => join(import.meta.dirname, `src/${page}.html`)),
    },
  },
  test: { root: '.', include: ['src/**/*.test.js', 'scripts/**/*.test.js'] },
});
