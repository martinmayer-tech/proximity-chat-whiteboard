import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));

interface ComposeService {
  image?: string;
  ports?: unknown[];
  volumes?: { type: string; source: string; target: string }[];
  healthcheck?: { test: string[] };
  environment?: Record<string, string>;
  depends_on?: Record<string, { condition: string }>;
}

function composeConfig(): { services: Record<string, ComposeService>; volumes?: Record<string, unknown> } | null {
  try {
    const json = execFileSync("docker", ["compose", "config", "--format", "json"], {
      cwd: ROOT,
      encoding: "utf8",
      // The Keycloak service needs an admin password. A placeholder renders the file.
      env: { ...process.env, KEYCLOAK_ADMIN_PASSWORD: "placeholder", WHITEBOARD_BACKEND_SECRET: "placeholder", LIVEKIT_API_SECRET: "placeholder" },
    });
    return JSON.parse(json) as { services: Record<string, ComposeService>; volumes?: Record<string, unknown> };
  } catch {
    return null;
  }
}

const config = composeConfig();

describe.skipIf(config === null)("req-003-stack-storage: PostgreSQL in Compose", () => {
  it("AC-1: postgres runs with a named volume, no host port, and a healthcheck", () => {
    const postgres = config?.services.postgres;
    expect(postgres?.image).toMatch(/^postgres:16/);
    expect(postgres?.ports ?? []).toEqual([]);
    expect(postgres?.volumes?.some((v) => v.type === "volume" && v.source === "pgdata")).toBe(true);
    expect(postgres?.healthcheck?.test.join(" ")).toContain("pg_isready");
    expect(Object.keys(config?.volumes ?? {})).toContain("pgdata");
  });

  it("AC-1: sync-server waits for postgres and gets a DATABASE_URL with no password", () => {
    const sync = config?.services["sync-server"];
    expect(sync?.depends_on?.postgres?.condition).toBe("service_healthy");
    const url = new URL(sync?.environment?.DATABASE_URL ?? "");
    expect(url.protocol).toBe("postgres:");
    expect(url.password).toBe("");
  });
});
