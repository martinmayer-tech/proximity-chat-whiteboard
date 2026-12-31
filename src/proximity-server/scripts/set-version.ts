/**
 * Writes the one version of the service, the SDK, and the contract into every file that holds it (ADR-0111).
 *   pnpm run set-version 1.2.0
 * `contract/README.md` says how to choose the next one.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const PACKAGES = ["proximity-client", "proximity-model", "proximity-server"];

/** Each pattern finds the text before a version, once in its file. */
export const PLACES: readonly { path: string; before: RegExp }[] = [
  { path: "product.yml", before: /^version: "/m },
  { path: "contract/openapi.yaml", before: /^ {2}version: /m },
  { path: "src/proximity-model/src/contract.ts", before: /^export const CONTRACT_VERSION: string = "/m },
  { path: "docs/about.md", before: /^version: "/m },
  { path: "docs/about.md", before: /^\| Version \| `/m },
  ...PACKAGES.flatMap((name) => [
    { path: `src/${name}/component.yml`, before: /^version: "/m },
    { path: `src/${name}/package.json`, before: /^ {2}"version": "/m },
  ]),
];

const versionAfter = (before: RegExp) => new RegExp(`(${before.source})(\\d+\\.\\d+\\.\\d+)`, before.flags);

/** The version at each place, or `undefined` where there is none. */
export function versions(root = ROOT): { path: string; version: string | undefined }[] {
  return PLACES.map(({ path, before }) => ({ path, version: versionAfter(before).exec(readFileSync(join(root, path), "utf8"))?.[2] }));
}

export function setVersion(version: string, root = ROOT): void {
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error("usage: set-version <major.minor.patch>");
  const missing = versions(root).filter((place) => place.version === undefined);
  if (missing.length > 0) throw new Error(`no version in ${missing.map(({ path }) => path).join(", ")}`);
  for (const { path, before } of PLACES) {
    const file = join(root, path);
    writeFileSync(file, readFileSync(file, "utf8").replace(versionAfter(before), (_, start: string) => start + version));
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) setVersion(process.argv[2] ?? "");
