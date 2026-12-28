import { readFile } from "node:fs/promises";
import { parseDistances } from "proximity-model";
import { z } from "zod";
import type { App } from "./types.ts";

/** An origin as a browser sends it: a scheme, a host, and a port that isn't the default. */
const isOrigin = (value: string): boolean => /^https?:/.test(value) && URL.canParse(value) && new URL(value).origin === value;

const count = (most: number) => z.int().min(1).max(most);

const entry = z
  .strictObject({
    clientId: z.string().min(1),
    backendClientId: z.string().min(1).optional(),
    origins: z.array(z.string().refine(isOrigin)).min(1),
    entry: z.enum(["ticket", "open"]).default("ticket"),
    distances: z
      .strictObject({ reference: z.number(), fadeStart: z.number(), silence: z.number(), close: z.number() })
      .refine((value) => parseDistances(value) !== undefined),
    nearest: count(100).default(20),
    maxPeople: count(1000).default(100),
    maxVoice: count(1000).default(50),
    messages: z
      .strictObject({
        keep: count(1000).default(200),
        hours: count(720).default(24),
        // A message of this length fits in a frame of 16 KiB.
        maxLength: count(4000).default(500),
        perWindow: count(1000).default(10),
        windowSeconds: count(3600).default(10),
      })
      .prefault({}),
  })
  // Only a backend issues tickets, so without one nobody could enter.
  .refine((app) => app.entry === "open" || app.backendClientId !== undefined, { path: ["backendClientId"] });

const list = z.strictObject({
  apps: z.record(z.string().regex(/^[a-z0-9][a-z0-9-]{0,62}$/), entry).refine((apps) => Object.keys(apps).length > 0),
});

/** A list of apps that fails its check. The message names each bad field and never its value. */
export class AppsError extends Error {
  constructor(problems: string[]) {
    super(`invalid apps file: ${problems.join(", ")}`);
    this.name = "AppsError";
  }
}

/** The path of each bad field. An unknown field reports its parent, so its own name joins the path. */
function pathsOf(issue: z.core.$ZodIssue): string[] {
  const names = issue.code === "unrecognized_keys" ? issue.keys.map((key) => [...issue.path, key]) : [issue.path];
  return names.map((path) => path.join(".") || "not an object");
}

/** The first client id that is already taken. One id must lead to one app and one role. */
function sharedClientId(apps: App[]): string | undefined {
  const seen = new Set<string>();
  for (const app of apps) {
    for (const field of ["clientId", "backendClientId"] as const) {
      const id = app[field];
      if (id === undefined) continue;
      if (seen.has(id)) return `apps.${app.id}.${field}`;
      seen.add(id);
    }
  }
  return undefined;
}

/** Reads the list of apps, and refuses anything that it doesn't know (ADR-0102). */
export function parseApps(text: string): App[] {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    // The parser's own message quotes the file.
    throw new AppsError(["not JSON"]);
  }
  const result = list.safeParse(json);
  if (!result.success) throw new AppsError(result.error.issues.flatMap(pathsOf));
  const apps = Object.entries(result.data.apps).map(([id, app]) => ({ id, ...app }));
  const shared = sharedClientId(apps);
  if (shared) throw new AppsError([shared]);
  return apps;
}

export async function loadApps(file: string): Promise<App[]> {
  const text = await readFile(file, "utf8").catch(() => {
    throw new Error("can't read the file that APPS_FILE names");
  });
  return parseApps(text);
}
