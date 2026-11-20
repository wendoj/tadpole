import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // One database, so test files must not run in parallel.
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
