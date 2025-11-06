import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite config for Stability 2026 admin frontend
export default defineConfig({
  root: __dirname,
  plugins: [react()],
  server: {
    port: 5300,
    proxy: {
      // Forward API calls to existing backend (running on 5173 in dev)
      '/api': {
        target: 'http://localhost:5173',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
  },
});
