/**
 * Fails when the contract changed and its version doesn't fit the change (ADR-0108).
 *   pnpm contract-check --base origin/main
 * It compares the files on disk with those of the base. Exit codes: 0 fits, 1 doesn't fit, 2 a wrong call or a bad file.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parse } from "yaml";
import { compareContracts, levelOf, versionProblem, type Contract } from "./contract-diff.ts";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));

/** Reads the contract with `read`, which gets each path from the root of the repository. */
export function readContract(read: (path: string) => string): Contract & { version: string } {
  const file = (name: string): unknown => parse(read(`contract/${name}`));
  const openapi = file("openapi.yaml") as { info: { version: string } };
  return {
    version: openapi.info.version,
    openapi,
    frames: file("live-frames.yaml"),
    limits: file("limits.yaml"),
    guarantees: file("guarantees.yaml"),
    sdk: file("sdk.json"),
  };
}

/** The new changelog entries that don't name the version. */
export function entriesWithoutVersion(entries: readonly { path: string; text: string }[], version: string): string[] {
  return entries.filter(({ text }) => !text.split("\n").includes(`**Contract:** ${version}`)).map(({ path }) => path);
}

/** Runs the whole check in the repository at `root`, and gives the exit code. */
export function check(base: string, root = ROOT, print: (line: string) => void = console.log): number {
  const git = (...args: string[]) => execFileSync("git", ["-C", root, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 16 * 1024 * 1024 });
  // This fails for an unknown base, so a typing mistake never counts as a base with no contract.
  const commit = git("rev-parse", "--verify", "--end-of-options", `${base}^{commit}`).trim();
  const onDisk = (path: string) => readFileSync(join(root, path), "utf8");
  const after = readContract(onDisk);
  const problems: string[] = [];

  if (git("ls-tree", "--name-only", commit, "contract/openapi.yaml").trim() === "") {
    print(`${base} has no contract yet, so ${after.version} is the first one.`);
  } else {
    const before = readContract((path) => git("show", `${commit}:${path}`));
    const changes = compareContracts(before, after);
    for (const { level, where, what } of changes) print(`${level}: ${where}: ${what}`);
    const level = levelOf(changes);
    print(`Contract ${before.version} to ${after.version}, with ${level === "none" ? "no change" : `a ${level} change`}.`);
    const problem = versionProblem(level, before.version, after.version);
    if (problem) problems.push(problem);
  }

  const added = git("diff", "--name-only", "--diff-filter=A", commit, "--", "plan/changelog").split("\n").filter(Boolean);
  const silent = entriesWithoutVersion(added.map((path) => ({ path, text: onDisk(path) })), after.version);
  for (const path of silent) problems.push(`${path} needs the line "**Contract:** ${after.version}".`);
  for (const problem of problems) print(problem);
  return problems.length > 0 ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [flag, base] = process.argv.slice(2).filter((argument) => argument !== "--");
  try {
    if (flag !== "--base" || !base) throw new Error("usage: contract-check --base <commit or branch>");
    process.exitCode = check(base);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 2;
  }
}
