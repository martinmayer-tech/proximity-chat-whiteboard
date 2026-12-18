import { defineConfig } from "vitest/config";

// The board soak (ADR-0070). It runs apart from `pnpm run test`, with a forced collection before each heap sample.
export default defineConfig({
  test: {
    include: ["soak/**/*.test.ts"],
    environment: "node",
    pool: "forks",
    execArgv: ["--expose-gc"],
  },
});
