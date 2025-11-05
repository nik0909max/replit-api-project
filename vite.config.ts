import path from "path";
import fs from "fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
  plugins: [react(), cloudflare()],
  server: {
    host: true,
    port: 5000,
    allowedHosts: true,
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
