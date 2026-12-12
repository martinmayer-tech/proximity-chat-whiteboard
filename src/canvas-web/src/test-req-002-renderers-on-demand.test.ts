import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { rendererPreloads } from "./bundle-report.ts";
import { builtChunks, productionBuild } from "./production-build.ts";

let outDir = "";

beforeAll(async () => {
  outDir = await productionBuild();
}, 120_000);

afterAll(() => rmSync(outDir, { recursive: true, force: true }));

describe("req-002-renderers-on-demand: the page preloads no PixiJS renderer", () => {
  it("AC-1: the rule names only a renderer chunk", () => {
    const html = [
      '<script type="module" src="/assets/index-a.js"></script>',
      '<link rel="modulepreload" href="/assets/WebGLRenderer-x.js">',
      '<link rel="modulepreload" href="/assets/react-x.js">',
    ].join("\n");
    expect(rendererPreloads(html)).toEqual(["WebGLRenderer-x.js"]);
  });

  it("AC-2: the built page preloads no renderer, and the renderer chunks exist", () => {
    const html = readFileSync(join(outDir, "index.html"), "utf8");
    expect(html).toContain('rel="modulepreload"');
    expect(rendererPreloads(html)).toEqual([]);
    const names = builtChunks(outDir).map((chunk) => chunk.name);
    expect(names.some((name) => name.startsWith("WebGLRenderer-"))).toBe(true);
    expect(names.some((name) => name.startsWith("CanvasRenderer-"))).toBe(true);
  });
});
