import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    css: true,
  },
  resolve: {
    alias: {
      "expressive-chat-bubbles": resolve(__dirname, "src/index.ts"),
    },
  },
});
