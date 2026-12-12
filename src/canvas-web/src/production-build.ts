import { mkdtempSync, readdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import type { Chunk } from "./bundle-report.ts";

const root = fileURLToPath(new URL("..", import.meta.url));

/** Builds the page as a deployment does, into a new temporary folder, and returns that folder. */
export async function productionBuild(): Promise<string> {
  const outDir = mkdtempSync(join(tmpdir(), "canvas-web-build-"));
  // Vitest sets NODE_ENV to test, and Vite then builds with DEV true. A deployment build runs without it.
  const nodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  try {
    await build({ root, mode: "production", logLevel: "silent", build: { outDir, emptyOutDir: true } });
  } finally {
    process.env.NODE_ENV = nodeEnv;
  }
  return outDir;
}

/** Each JavaScript file under a build folder, with its size in bytes. */
export function builtChunks(outDir: string): Chunk[] {
  return readdirSync(join(outDir, "assets"))
    .filter((name) => name.endsWith(".js"))
    .map((name) => ({ name, bytes: statSync(join(outDir, "assets", name)).size }));
}
