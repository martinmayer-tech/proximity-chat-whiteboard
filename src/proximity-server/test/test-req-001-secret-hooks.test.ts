import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");
const TOOLS = ["bash", "cat", "dirname", "env", "git", "grep"];

/** Fails on the word LEAK in what Git shows for the arguments, as gitleaks does on a secret. */
const FAKE_GITLEAKS = `#!/usr/bin/env bash
echo "$*" >> "$CALLS"
for arg in "$@"; do
  case $arg in
    --staged) found=$(git diff --staged) ;;
    --log-opts=*) found=$(git log -p \${arg#--log-opts=}) ;;
  esac
done
if grep -q LEAK <<< "$found"; then exit 1; fi
`;

let folder = "";
let work = "";
let env: NodeJS.ProcessEnv = {};

const git = (...args: string[]) => spawnSync("git", args, { cwd: work, encoding: "utf8", env });
function commit(text: string, ...flags: string[]) {
  writeFileSync(join(work, "file.txt"), text);
  git("add", "file.txt");
  return git("commit", "--quiet", "--message", "Change the file", ...flags);
}
const remoteBranches = () => execFileSync("git", ["branch", "--format=%(refname:short)"], { cwd: join(folder, "remote.git"), encoding: "utf8" }).trim();

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "secret-hooks-"));
  work = join(folder, "work");
  const bin = join(folder, "bin");
  mkdirSync(bin);
  // Only these programs exist, so a real gitleaks or Docker on this computer takes no part.
  for (const name of TOOLS) symlinkSync(execFileSync("which", [name], { encoding: "utf8" }).trim(), join(bin, name));
  writeFileSync(join(bin, "gitleaks"), FAKE_GITLEAKS);
  chmodSync(join(bin, "gitleaks"), 0o755);
  env = { PATH: bin, HOME: folder, CALLS: join(folder, "calls"), GIT_CONFIG_NOSYSTEM: "1" };
  execFileSync("git", ["init", "--quiet", "--bare", join(folder, "remote.git")]);
  execFileSync("git", ["init", "--quiet", "--initial-branch=main", work]);
  cpSync(join(ROOT, ".githooks"), join(work, ".githooks"), { recursive: true });
  for (const [key, value] of [["user.name", "Ada"], ["user.email", "ada@example.test"], ["core.hooksPath", ".githooks"]] as const) git("config", key, value);
  git("remote", "add", "origin", join(folder, "remote.git"));
});
afterEach(() => rmSync(folder, { recursive: true, force: true }));

describe("req-001-secret-hooks: a secret never leaves this computer", () => {
  it("refuses a commit that adds a secret, and takes one that doesn't", () => {
    expect(commit("LEAK")).toMatchObject({ status: 1, stderr: expect.stringContaining("Commit refused") as string });
    expect(commit("fine").status).toBe(0);
    expect(readFileSync(env.CALLS!, "utf8")).toContain(`--config ${git("rev-parse", "--show-toplevel").stdout.trim()}/.github/gitleaks.toml --redact`);
  });

  it("refuses a push with a secret in an earlier commit, though the last one removes it", () => {
    commit("fine");
    expect(git("push", "origin", "main").status).toBe(0);
    commit("LEAK", "--no-verify");
    commit("fine again");
    git("branch", "topic");
    expect(git("push", "origin", "main", "topic")).toMatchObject({ stderr: expect.stringContaining("Push refused") as string });
    expect(remoteBranches()).toBe("main");
  });

  it("scans the whole history for a new remote, and nothing for a deleted branch", () => {
    commit("fine");
    git("push", "origin", "main", "main:old");
    rmSync(env.CALLS!);
    expect(git("push", "origin", ":old").status).toBe(0);
    expect(existsSync(env.CALLS!)).toBe(false);
    commit("LEAK", "--no-verify");
    git("update-ref", "refs/remotes/origin/main", "main");
    execFileSync("git", ["init", "--quiet", "--bare", join(folder, "second.git")]);
    expect(git("push", join(folder, "second.git"), "main").stderr).toContain("Push refused");
  });

  it("refuses both when neither gitleaks nor Docker can scan", () => {
    commit("fine");
    rmSync(join(env.PATH!, "gitleaks"));
    expect(commit("more")).toMatchObject({ status: 1, stderr: expect.stringContaining("needs gitleaks") as string });
    expect(git("push", "origin", "main").stderr).toContain("Push refused");
    expect(remoteBranches()).toBe("");
  });

  it("runs the hooks of the planning pack after the scan, and a refusal of theirs counts", () => {
    const hooks = join(work, "ravintio-north-star/hooks");
    mkdirSync(hooks, { recursive: true });
    const names = ["pre-commit", "commit-msg", "pre-push"];
    const write = (end: string) => {
      for (const name of names) writeFileSync(join(hooks, name), `#!/usr/bin/env bash\necho "pack ${name} $#" >> "$CALLS"\n${end}\n`, { mode: 0o755 });
    };
    write("exit 0");
    expect(commit("fine").status).toBe(0);
    expect(git("push", "origin", "main").status).toBe(0);
    const calls = readFileSync(env.CALLS!, "utf8").trim().split("\n");
    expect(calls.filter((line) => line.startsWith("pack"))).toEqual(["pack pre-commit 0", "pack commit-msg 1", "pack pre-push 2"]);
    expect(calls[0]).toContain("--staged");
    write("exit 1");
    expect(commit("more").status).toBe(1);
    expect(commit("LEAK").stderr).toContain("Commit refused");
  });

  it("turns on with pnpm install, and scans with the image of CI", () => {
    expect((JSON.parse(read("package.json")) as { scripts: Record<string, string> }).scripts.prepare).toBe("git config core.hooksPath .githooks || true");
    for (const name of ["commit-msg", "pack-hook.sh", "pre-commit", "pre-push", "secret-scan.sh"]) expect(statSync(join(ROOT, ".githooks", name)).mode & 0o111, name).toBe(0o111);
    const image = /ghcr\.io\/gitleaks\/gitleaks:v[\d.]+@sha256:[0-9a-f]{64}/;
    expect(image.exec(read(".githooks/secret-scan.sh"))?.[0]).toBe(image.exec(read(".github/workflows/app-ci.yml"))?.[0]);
  });
});
