import { defineConfig } from 'vite';
import include from './vite-include.js';

export default defineConfig({
  root: 'src',
  base: './', // the build also works in a subdirectory
  plugins: [include()],
  build: { outDir: '../dist', emptyOutDir: true },
  test: { root: '.', include: ['src/**/*.test.js'] },
});
