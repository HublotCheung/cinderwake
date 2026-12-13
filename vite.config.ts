// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { defineConfig } from 'vite';

// Relative base so the same build works on GitHub Pages, local preview and file://.
export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      output: {
        banner: '/*! CINDERWAKE © 2026 Hublot_Cheung. Non-commercial study and collaboration only. Third-party components retain their licenses; see THIRD_PARTY_NOTICES.txt. */',
      },
    },
    target: 'es2020',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
  },
  server: { port: 5173, strictPort: true },
});
