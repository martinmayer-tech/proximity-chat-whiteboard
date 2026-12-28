import { fileURLToPath } from "node:url";
import { build, type Rollup } from "vite";
import { describe, expect, it } from "vitest";

describe("req-006-proximity-sdk: AC-2, a page without voice fetches no LiveKit code", () => {
  it("keeps LiveKit in a chunk of its own that only a dynamic import reaches", async () => {
    const entry = fileURLToPath(new URL("../src/index.ts", import.meta.url));
    const result = (await build({
      configFile: false,
      logLevel: "silent",
      build: { write: false, minify: false, rollupOptions: { input: entry, preserveEntrySignatures: "strict" } },
    })) as Rollup.RollupOutput;
    const chunks = result.output.filter((output) => output.type === "chunk");
    const first = chunks.find((chunk) => chunk.isEntry)!;
    // The page fetches the entry and everything that it imports at once.
    const atOnce = new Set([first.fileName]);
    for (const name of atOnce) for (const next of chunks.find(({ fileName }) => fileName === name)?.imports ?? []) atOnce.add(next);
    const holdsLiveKit = (chunk: Rollup.OutputChunk) => Object.keys(chunk.modules).some((id) => id.includes("livekit-client"));
    expect(first.exports).toContain("joinSpace");
    expect(chunks.filter((chunk) => atOnce.has(chunk.fileName)).some(holdsLiveKit)).toBe(false);
    const later = chunks.filter(holdsLiveKit);
    expect(later.length).toBeGreaterThan(0);
    expect(first.dynamicImports.some((name) => later.some(({ fileName }) => fileName === name))).toBe(true);
  }, 30_000);
});
