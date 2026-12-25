import { defineConfig } from "vitest/config";

// The relay peer check needs a running TURN relay, so the unit run leaves it out (ADR-0089).
export default defineConfig({
  test: {
    include: ["relay-check/**/*.test.ts"],
    testTimeout: 30_000,
  },
});
