import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { CONTRACT_VERSION } from "proximity-model";
import { build } from "vite";

const here = fileURLToPath(new URL("..", import.meta.url));
const repository = resolve(here, "../..");
const require = createRequire(import.meta.url);

/** The package takes the version of the product, so an app can tell which service it fits. */
function productVersion(): string {
  const version = /^version: "(\d+\.\d+\.\d+)"$/m.exec(readFileSync(join(repository, "product.yml"), "utf8"))?.[1];
  if (!version) throw new Error("product.yml holds no version");
  return version;
}

/** Turns each import of a declaration into one that any TypeScript setting of an app can follow. */
function portable(text: string, folder: string): string {
  return text
    .replace(/(["'])(\.\.?\/[^"']+)\.ts\1/g, "$1$2.js$1")
    .replace(/(["'])proximity-model\1/g, `$1${folder === "proximity-client" ? "../../proximity-model/src/index.js" : "./index.js"}$1`);
}

/** Copies the declarations that the public names reach, and leaves the internal ones out. */
function copyTypes(from: string, to: string): void {
  const entry = join("proximity-client", "src", "index.d.ts");
  const files = new Set([entry]);
  // A set also visits what joins it during the loop.
  for (const file of files) {
    const text = portable(readFileSync(join(from, file), "utf8"), file.split("/")[0] ?? "");
    for (const [, path = ""] of text.matchAll(/["'](\.\.?\/[^"']+)\.js["']/g)) files.add(`${join(dirname(file), path)}.d.ts`);
    mkdirSync(dirname(join(to, file)), { recursive: true });
    writeFileSync(join(to, file), text);
  }
}

/** Writes the package as a file into `into`, and returns the path of that file. */
export async function packageSdk(into = join(here, "dist")): Promise<string> {
  const version = productVersion();
  const work = mkdtempSync(join(tmpdir(), "proximity-client-"));
  try {
    const folder = join(work, "package");
    const types = join(work, "types");
    // Vite takes production mode from NODE_ENV, which a test runner sets to `test`.
    const nodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    try {
      await build({ configFile: join(here, "vite.package.config.ts"), logLevel: "warn", build: { outDir: join(folder, "dist"), emptyOutDir: true } });
    } finally {
      if (nodeEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = nodeEnv;
    }
    const compiler = join(dirname(require.resolve("typescript/package.json")), "bin/tsc");
    execFileSync(process.execPath, [compiler, "-p", join(here, "tsconfig.package.json"), "--outDir", types], { stdio: "inherit" });
    copyTypes(types, join(folder, "dist/types"));

    const own = JSON.parse(readFileSync(join(here, "package.json"), "utf8")) as { dependencies: Record<string, string> };
    const license = join(repository, "LICENSE");
    const manifest = {
      name: "proximity-client",
      version,
      description: "Positional voice and text for a web page.",
      // An app installs the file itself. This stops a publish to a registry by mistake.
      private: true,
      license: "MIT",
      // The contract that this SDK speaks, so another repository can tell an API change from any other (ADR-0108).
      proximityContract: CONTRACT_VERSION,
      type: "module",
      sideEffects: false,
      exports: { ".": { types: "./dist/types/proximity-client/src/index.d.ts", default: "./dist/index.js" } },
      types: "./dist/types/proximity-client/src/index.d.ts",
      dependencies: { "livekit-client": own.dependencies["livekit-client"] },
    };
    writeFileSync(join(folder, "package.json"), `${JSON.stringify(manifest, null, 2)}\n`);
    cpSync(join(here, "scripts/package-readme.md"), join(folder, "README.md"));
    if (existsSync(license)) cpSync(license, join(folder, "LICENSE"));

    mkdirSync(into, { recursive: true });
    const file = join(into, `proximity-client-${version}.tgz`);
    rmSync(file, { force: true });
    // npm gives every entry the same fixed date, so the same source always gives the same file.
    execFileSync("npm", ["pack", "--ignore-scripts", "--silent", "--pack-destination", into], { cwd: folder, stdio: ["ignore", "ignore", "inherit"] });
    return file;
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) console.log(await packageSdk());
