import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const webDockerfile = read("../Dockerfile");
const serverDockerfile = read("../../sync-server/Dockerfile");
const compose = read("../../../docker-compose.yml");

const PINNED = /@sha256:[0-9a-f]{64}\b/;
const images = [
  ...[webDockerfile, serverDockerfile].flatMap((file) => [...file.matchAll(/^FROM\s+(\S+)/gm)].map((match) => match[1]!)),
  ...[...compose.matchAll(/^\s+image:\s+(\S+)/gm)].map((match) => match[1]!),
];

/** The block of one compose service, up to the next service or top-level key. */
function service(name: string): string {
  const start = compose.indexOf(`\n  ${name}:\n`);
  const rest = compose.slice(start + 1);
  const end = rest.slice(1).search(/\n {2}[a-z-]+:\n|\n[a-z]/);
  return end < 0 ? rest : rest.slice(0, end + 1);
}

describe("req-001-locked-images: images build and run locked down", () => {
  it("AC-1: the web image build stops without a sync URL", () => {
    expect(webDockerfile).toMatch(/RUN test -n "\$VITE_SYNC_URL" \|\| \{ echo "set VITE_SYNC_URL" >&2; exit 1; \}/);
    const check = webDockerfile.indexOf('test -n "$VITE_SYNC_URL"');
    expect(check).toBeLessThan(webDockerfile.indexOf("run build"));
    expect(service("canvas-web")).toMatch(/VITE_SYNC_URL: \$\{VITE_SYNC_URL:-ws:\/\/localhost:1234\}/);
  });

  it("AC-2: each image but Keycloak pins a digest", () => {
    expect(images.length).toBeGreaterThanOrEqual(6);
    for (const image of images) {
      if (image.startsWith("quay.io/keycloak/")) continue;
      expect(image, image).toMatch(PINNED);
    }
  });

  it("AC-2: the web image serves from the unprivileged nginx", () => {
    const base = [...webDockerfile.matchAll(/^FROM\s+(\S+)/gm)].at(-1)![1]!;
    expect(base).toMatch(/^public\.ecr\.aws\/nginx\/nginx-unprivileged:1\.29-alpine@sha256:/);
    expect(webDockerfile).toMatch(/^USER 101$/m);
  });

  it.each(["canvas-web", "sync-server"])("AC-3: compose runs %s read-only without capabilities", (name) => {
    const block = service(name);
    expect(block).toMatch(/\n {4}read_only: true\n/);
    expect(block).toMatch(/\n {4}cap_drop: \[ALL\]\n/);
    expect(block).toMatch(/\n {4}security_opt: \["no-new-privileges:true"\]\n/);
    expect(block).toMatch(/\n {4}tmpfs: \["\/tmp"\]\n/);
  });

  it("AC-3: the compose job checks the web container user", () => {
    const workflow = read("../../../.github/workflows/app-ci.yml");
    expect(workflow).toContain("docker compose exec -T canvas-web id -u");
  });
});
