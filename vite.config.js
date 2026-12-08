import { defineConfig } from 'vite';

export default defineConfig({
  root: 'src',
  base: './', // the build also works in a subdirectory
  build: { outDir: '../dist', emptyOutDir: true },
  test: { root: '.', include: ['tests/**/*.test.js'] },
});
