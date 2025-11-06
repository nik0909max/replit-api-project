import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite config for Stability 2026 client frontend
export default defineConfig({
  root: __dirname,
  plugins: [react()],
  server: {
    port: 5301,
    proxy: {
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
