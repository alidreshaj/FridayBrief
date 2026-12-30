import { defineConfig } from "vitest/config";

export default defineConfig({
  // Lets the tests use "@/..." like the rest of the code.
  resolve: { tsconfigPaths: true },
  test: {
    include: ["tests/**/*.test.ts"],
    setupFiles: ["tests/setup.ts"],
  },
});
