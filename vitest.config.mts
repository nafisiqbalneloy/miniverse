import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  // vmThreads: the default pool crashes on this Node version (v25) with "reading 'config'".
  test: { include: ["src/**/*.test.ts"], pool: "vmThreads" },
});
