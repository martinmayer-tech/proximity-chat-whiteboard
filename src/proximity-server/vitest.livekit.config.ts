import { defineConfig } from "vitest/config";

/** The checks against a real LiveKit server. LIVEKIT_BIN names its binary, and scripts/fetch-livekit.sh fetches it. */
export default defineConfig({
  test: {
    include: ["livekit-check/**/*.test.ts"],
    environment: "node",
    testTimeout: 30_000,
    hookTimeout: 30_000,
    // One LiveKit and one browser at a time keep the timings steady on a small runner.
    fileParallelism: false,
  },
});
