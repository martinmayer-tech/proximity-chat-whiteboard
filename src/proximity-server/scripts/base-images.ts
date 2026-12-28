import { resolve } from "node:path";

/** The same images on Google's mirror, by their address on Amazon's registry. */
const MIRRORS: Record<string, string> = {
  "public.ecr.aws/docker/library/node": "mirror.gcr.io/library/node",
  "public.ecr.aws/nginx/nginx-unprivileged": "mirror.gcr.io/nginxinc/nginx-unprivileged",
};

/** Maps each base image of a Dockerfile to its mirror. The digest stays, so both sources give the same bytes. */
export function mirrorsOf(dockerfile: string): Record<string, string> {
  const contexts: Record<string, string> = {};
  for (const [, image = ""] of dockerfile.matchAll(/^FROM\s+(public\.ecr\.aws\/\S+)/gm)) {
    const [address = "", digest] = image.split("@");
    if (!digest) throw new Error(`${image} has no digest`);
    const name = address.replace(/:[^/]*$/, "");
    const mirror = MIRRORS[name];
    if (!mirror) throw new Error(`no mirror is known for ${name}`);
    contexts[image] = `docker-image://${mirror}@${digest}`;
  }
  return contexts;
}

export interface ComposeConfig {
  services: Record<string, { build?: { context: string; dockerfile?: string } }>;
}

/** A Compose file that swaps the base images of each service that Compose builds. */
export function mirrorOverride({ services }: ComposeConfig, read: (path: string) => string) {
  const built = Object.entries(services).flatMap(([name, { build }]) => {
    if (!build) return [];
    const text = read(resolve(build.context, build.dockerfile ?? "Dockerfile"));
    return [[name, { build: { additional_contexts: mirrorsOf(text) } }] as const];
  });
  return { services: Object.fromEntries(built) };
}
