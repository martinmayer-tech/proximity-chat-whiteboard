import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import { afterAll, describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("..", import.meta.url));
const outDir = mkdtempSync(join(tmpdir(), "canvas-web-build-"));

afterAll(() => rmSync(outDir, { recursive: true, force: true }));

/** Every JavaScript file under a folder, as text. */
function scripts(folder: string): string[] {
  return readdirSync(folder, { recursive: true, encoding: "utf8" })
    .filter((name) => name.endsWith(".js"))
    .map((name) => readFileSync(join(folder, name), "utf8"));
}

describe("req-003-no-test-hooks: production builds hold no test hooks", () => {
  it("AC-1: no built script holds __board or __voice", { timeout: 120_000 }, async () => {
    // Vitest sets NODE_ENV to test, and Vite then builds with DEV true. A deployment build runs without it.
    const nodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    try {
      await build({ root, mode: "production", logLevel: "silent", build: { outDir, emptyOutDir: true } });
    } finally {
      process.env.NODE_ENV = nodeEnv;
    }

    const bundle = scripts(outDir);
    expect(bundle.length).toBeGreaterThan(0);
    // A boolean keeps a failure from printing a whole minified bundle.
    expect(bundle.some((text) => text.includes("__board"))).toBe(false);
    expect(bundle.some((text) => text.includes("__voice"))).toBe(false);
  });
});
