import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) {
            return 'react-vendor';
          }
          // Keep battle HD-2D renderer out of the title-screen critical path.
          // Do NOT bucket all of /src/renderer here — TitleScreen uses particles.
          if (
            id.includes('/src/renderer/pixelRenderer') ||
            id.includes('/src/renderer/spritePolish')
          ) {
            return 'renderer-battle';
          }
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
