import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { mirrorOverride, mirrorsOf } from "../scripts/base-images.ts";

const read = (path: string) => readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8");
const DIGEST = `sha256:${"a".repeat(64)}`;

describe("req-001-twenty-voices: CI takes the base images from a mirror first", () => {
  it("keeps the digest, and takes both images of the Dockerfiles", () => {
    const text = `FROM public.ecr.aws/docker/library/node:22-alpine@${DIGEST} AS build\nFROM public.ecr.aws/nginx/nginx-unprivileged:1.29-alpine@${DIGEST}\n`;
    expect(mirrorsOf(text)).toEqual({
      [`public.ecr.aws/docker/library/node:22-alpine@${DIGEST}`]: `docker-image://mirror.gcr.io/library/node@${DIGEST}`,
      [`public.ecr.aws/nginx/nginx-unprivileged:1.29-alpine@${DIGEST}`]: `docker-image://mirror.gcr.io/nginxinc/nginx-unprivileged@${DIGEST}`,
    });
  });

  it("leaves out a stage of the same file, and refuses a base image that it doesn't know", () => {
    expect(mirrorsOf(`FROM public.ecr.aws/docker/library/node:22@${DIGEST} AS deps\nFROM deps\n`)).toEqual({ [`public.ecr.aws/docker/library/node:22@${DIGEST}`]: `docker-image://mirror.gcr.io/library/node@${DIGEST}` });
    expect(() => mirrorsOf(`FROM public.ecr.aws/other/thing:1@${DIGEST}\n`)).toThrow("no mirror is known for public.ecr.aws/other/thing");
    expect(() => mirrorsOf("FROM public.ecr.aws/docker/library/node:22\n")).toThrow("has no digest");
  });

  for (const name of ["canvas-web", "proximity-server", "sync-server"]) {
    it(`finds a mirror for each base image of ${name}`, () => {
      const text = read(`src/${name}/Dockerfile`);
      const bases = new Set([...text.matchAll(/^FROM (public\.ecr\.aws\/\S+)/gm)].map(([, image]) => image));
      expect(bases.size).toBeGreaterThan(0);
      expect(new Set(Object.keys(mirrorsOf(text)))).toEqual(bases);
    });
  }

  it("gives each built service of Compose its own mirrors, and no other setting", () => {
    const config = { services: { web: { build: { context: "/repo", dockerfile: "web/Dockerfile" } }, db: {} } };
    const override = mirrorOverride(config, (path) => (path === "/repo/web/Dockerfile" ? `FROM public.ecr.aws/docker/library/node:22@${DIGEST}\n` : ""));
    expect(override).toEqual({ services: { web: { build: { additional_contexts: { [`public.ecr.aws/docker/library/node:22@${DIGEST}`]: `docker-image://mirror.gcr.io/library/node@${DIGEST}` } } } } });
  });

  it("builds both stacks of CI through the mirror, and no later step builds again", () => {
    const workflow = read(".github/workflows/app-ci.yml");
    expect(workflow).toContain("node --experimental-strip-types src/proximity-server/scripts/build-images.ts docker compose -f docker-compose.yml");
    expect(workflow).toContain("node --experimental-strip-types src/proximity-server/scripts/build-images.ts deploy/shared-server/compose.sh");
    expect(workflow).not.toMatch(/compose(\.sh)? (up --build|build)/);
  });
});
