import path from "path";
import fs from "fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
  plugins: [react(), cloudflare()],
  server: {
    host: true,
    port: 5173,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8787',
        changeOrigin: true,
        secure: false,
        ws: true,
      },
    },
    hmr: {
      port: 5174,
      clientPort: 5174,
    },
    https:
      process.env.HTTPS === "true"
        ? {
            key: fs.readFileSync("certs/localhost-key.pem"),
            cert: fs.readFileSync("certs/localhost.pem"),
          }
        : undefined,
  },
  build: {
    chunkSizeWarningLimit: 5000,
    sourcemap: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
