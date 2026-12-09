import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: "./",
  plugins: [react()],
  root: resolve(rootDir, "demo"),
  resolve: {
    alias: {
      "expressive-chat-bubbles": resolve(rootDir, "src/index.ts"),
    },
  },
  build: {
    outDir: resolve(rootDir, "demo-dist"),
    emptyOutDir: true,
  },
  server: {
    port: 5173,
  },
});
