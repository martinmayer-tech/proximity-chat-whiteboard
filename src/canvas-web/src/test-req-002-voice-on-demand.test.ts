import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CHUNK_LIMIT_BYTES, firstLoad, LIVEKIT_LIMIT_BYTES, oversizeChunks, staticImports } from "./bundle-report.ts";
import { builtChunks, productionBuild } from "./production-build.ts";

let outDir = "";

beforeAll(async () => {
  outDir = await productionBuild();
}, 120_000);

afterAll(() => rmSync(outDir, { recursive: true, force: true }));

describe("req-002-voice-on-demand: the page fetches LiveKit only for voice", () => {
  it("AC-1: only the LiveKit chunk may pass the common limit, up to its own", () => {
    expect(LIVEKIT_LIMIT_BYTES).toBe(650_000);
    const sizes = [
      { name: "livekit-client.esm-a.js", bytes: 650_000 },
      { name: "livekit-client.esm-b.js", bytes: 650_001 },
      { name: "index-livekit-client.js", bytes: 500_001 },
    ];
    expect(oversizeChunks(sizes)).toEqual(["livekit-client.esm-b.js", "index-livekit-client.js"]);
  });

  it("AC-1: the rule tells a static import from a dynamic one", () => {
    const script = `import{a}from"./react-x.js";import "./sync-x.js";import*as b from './auth-x.js';const c=()=>import("./livekit-client-x.js")`;
    expect(staticImports(script)).toEqual(["react-x.js", "sync-x.js", "auth-x.js"]);
  });

  it("AC-1: nothing that loads with the page holds or imports the LiveKit chunk", () => {
    const big = builtChunks(outDir).filter(({ bytes }) => bytes > CHUNK_LIMIT_BYTES);
    expect(big).toHaveLength(1);
    const [livekit] = big;
    expect(livekit?.name).toMatch(/^livekit-client/);

    const loaded = new Set(firstLoad(readFileSync(join(outDir, "index.html"), "utf8")));
    // A set also visits what joins it during the loop, so this follows each import to its end.
    for (const name of loaded) {
      for (const next of staticImports(readFileSync(join(outDir, "assets", name), "utf8"))) loaded.add(next);
    }
    expect(loaded.size).toBeGreaterThan(3);
    expect([...loaded].filter((name) => name === livekit?.name)).toEqual([]);
    const sources = [...loaded].map((name) => readFileSync(join(outDir, "assets", name), "utf8"));
    // The entry still names the chunk, because a voice join imports it.
    expect(sources.some((source) => source.includes(`import(\`./${livekit?.name}\``) || source.includes(`import("./${livekit?.name}"`))).toBe(true);
  });
});
