import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CONTRACT_VERSION } from "proximity-model";
import { packageSdk } from "../scripts/package.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const work = mkdtempSync(join(tmpdir(), "sdk-package-test-"));
const folder = join(work, "package");
let file = "";

beforeAll(async () => {
  file = await packageSdk(work);
  execFileSync("tar", ["-xzf", file, "-C", work]);
}, 60_000);
afterAll(() => rmSync(work, { recursive: true, force: true }));

/** Every exported name of a module, with `type` in front of the names that hold no value. */
function names(entry: string): string[] {
  const program = ts.createProgram([entry], { module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022, allowImportingTsExtensions: true, noEmit: true, types: [] });
  const checker = program.getTypeChecker();
  const module = checker.getSymbolAtLocation(program.getSourceFile(entry)!)!;
  return checker
    .getExportsOfModule(module)
    .map((symbol) => {
      const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
      return `${target.flags & ts.SymbolFlags.Value ? "" : "type "}${symbol.name}`;
    })
    .sort();
}

const hash = (path: string) => createHash("sha256").update(readFileSync(path)).digest("hex");

describe("req-001-package: the SDK as one file", () => {
  // It runs the TypeScript compiler twice, which took 6 seconds on a CI runner.
  it("AC-1: the package exports the same names as the source", { timeout: 60_000 }, async () => {
    const source = names(new URL("../src/index.ts", import.meta.url).pathname);
    expect(source).toContain("joinSpace");
    expect(source).toContain("type Chat");
    expect(names(join(folder, "dist/types/proximity-client/src/index.d.ts"))).toEqual(source);
    const built = (await import(pathToFileURL(join(folder, "dist/index.js")).href)) as object;
    expect(Object.keys(built).sort()).toEqual(source.filter((name) => !name.startsWith("type ")));
  });

  it("AC-1: takes the version of the product, and pins LiveKit as its only dependency", () => {
    const version = /^version: "(.+)"$/m.exec(read("../../../product.yml"))![1]!;
    expect(basename(file)).toBe(`proximity-client-${version}.tgz`);
    const manifest = JSON.parse(readFileSync(join(folder, "package.json"), "utf8")) as Record<string, unknown>;
    const own = JSON.parse(read("../package.json")) as { dependencies: Record<string, string> };
    expect(manifest).toMatchObject({ name: "proximity-client", version, private: true, proximityContract: CONTRACT_VERSION, type: "module", dependencies: { "livekit-client": own.dependencies["livekit-client"] } });
    expect(Object.keys(manifest["dependencies"] as object)).toEqual(["livekit-client"]);
    expect(manifest).not.toHaveProperty("scripts");
  });

  it("AC-1: holds the code, its map, the types, and the README, and nothing else", () => {
    // Folders have no extension. The licence file has none either.
    const files = readdirSync(folder, { recursive: true, encoding: "utf8" }).filter((name) => /\.\w+$/.test(name) || name === "LICENSE");
    const license = existsSync(new URL("../../../LICENSE", import.meta.url)) ? ["LICENSE"] : [];
    expect(files.filter((name) => !name.endsWith(".d.ts")).sort()).toEqual([...license, "README.md", "dist/index.js", "dist/index.js.map", "package.json"].sort());
    expect(readFileSync(join(folder, "README.md"), "utf8")).toContain("add-to-your-app.md");
  });

  it("AC-1: names no other package but LiveKit, and no path of this machine", () => {
    const code = readFileSync(join(folder, "dist/index.js"), "utf8");
    expect([...code.matchAll(/\b(?:from|import)\s*\(?\s*["']([^"']+)["']/g)].map((match) => match[1])).toEqual(["livekit-client"]);
    expect(code).toContain('import("livekit-client")');
    const { sources } = JSON.parse(readFileSync(join(folder, "dist/index.js.map"), "utf8")) as { sources: string[] };
    expect(sources.length).toBeGreaterThan(10);
    for (const source of sources) expect(source).toMatch(/^proximity-(client|model)\/src\/\w+\.ts$/);
  });

  it("AC-1: each run gives the same bytes", { timeout: 60_000 }, async () => {
    const before = hash(file);
    expect(hash(await packageSdk(work))).toBe(before);
  });
});
