import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { CONTRACT_VERSION } from "proximity-model";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { PLACES, setVersion, versions } from "../scripts/set-version.ts";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));

describe("0000131 req-001: one version for the service, the SDK, and the contract", () => {
  let root = "";
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "one-version-"));
    for (const { path } of PLACES) cpSync(join(ROOT, path), join(root, path));
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it("AC-1: every file holds the same version", () => {
    for (const { path, version } of versions()) expect(version, path).toBe(CONTRACT_VERSION);
  });

  it("AC-2: one command changes every file, and nothing else in it", () => {
    const text = (from: string, path: string) => readFileSync(join(from, path), "utf8");
    setVersion("98.7.6", root);
    for (const { path, version } of versions(root)) expect(version, path).toBe("98.7.6");
    for (const { path } of PLACES) expect(text(root, path).replaceAll("98.7.6", CONTRACT_VERSION), path).toBe(text(ROOT, path));
  });

  it("AC-2: a wrong version, or a file without one, changes nothing", () => {
    expect(() => setVersion("1.2", root)).toThrow("usage");
    writeFileSync(join(root, "docs/about.md"), "# About\n");
    expect(() => setVersion("98.7.6", root)).toThrow("no version in docs/about.md");
    expect(versions(root)[0]!.version).toBe(CONTRACT_VERSION);
  });
});
