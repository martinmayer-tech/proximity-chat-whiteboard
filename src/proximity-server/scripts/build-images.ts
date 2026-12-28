// Builds the images of a Compose project for CI. The base images come from Google's mirror first, and from Amazon's
// registry second, because each one refuses runners that share an address with many others.
// Give it the Compose command, such as: build-images.ts docker compose -f docker-compose.yml
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mirrorOverride, type ComposeConfig } from "./base-images.ts";

const [command, ...args] = process.argv.slice(2);
if (!command) throw new Error("give the Compose command, such as docker compose -f docker-compose.yml");

// The config holds secrets, so nothing prints it.
const config = spawnSync(command, [...args, "config", "--format", "json"], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], maxBuffer: 16 * 1024 * 1024 });
if (config.status !== 0) throw new Error("Compose could not read the project");
const folder = mkdtempSync(join(tmpdir(), "base-images-"));
const override = join(folder, "mirror.json");
writeFileSync(override, JSON.stringify(mirrorOverride(JSON.parse(config.stdout) as ComposeConfig, (path) => readFileSync(path, "utf8")), null, 2));

/** Plain progress names the address of each base image in the log. */
function build(source: string, extra: string[]): boolean {
  console.log(`Base images: trying ${source}`);
  const { status } = spawnSync(command as string, [...args, ...extra, "build"], { stdio: "inherit", env: { ...process.env, BUILDKIT_PROGRESS: "plain" } });
  console.log(`Base images: ${status === 0 ? "this run used" : "no build from"} ${source}`);
  return status === 0;
}

const done = build("mirror.gcr.io", ["-f", override]) || build("public.ecr.aws", []);
rmSync(folder, { recursive: true, force: true });
process.exitCode = done ? 0 : 1;
