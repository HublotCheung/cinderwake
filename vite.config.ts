import { defineConfig } from 'vite';

// Relative base so the same build works on GitHub Pages, local preview and file://.
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
  },
  server: { port: 5173, strictPort: true },
});
