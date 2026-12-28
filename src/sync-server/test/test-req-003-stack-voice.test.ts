import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const read = (path: string) => readFileSync(`${ROOT}${path}`, "utf8");

interface ComposeService {
  ports?: { host_ip?: string; published?: string; target?: number }[];
  environment?: Record<string, string>;
  build?: { args?: Record<string, string> };
}

interface Apps {
  apps: Record<string, { clientId: string; backendClientId: string; origins: string[]; entry: string; maxPeople?: number }>;
}

const BACKEND = "placeholder-of-the-backend";

/** The rendered stack with every profile on, so an optional service can't hide. */
function services(): Record<string, ComposeService> {
  const env = { ...process.env, KEYCLOAK_ADMIN_PASSWORD: "placeholder", WHITEBOARD_BACKEND_SECRET: BACKEND, LIVEKIT_API_SECRET: "placeholder" };
  const json = execFileSync("docker", ["compose", "--profile", "*", "config", "--format", "json"], { cwd: ROOT, encoding: "utf8", env });
  return (JSON.parse(json) as { services: Record<string, ComposeService> }).services;
}

function dockerPresent(): boolean {
  try {
    execFileSync("docker", ["compose", "version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

/** The text of one CI job, up to the next job. */
function job(name: string): string {
  const workflow = read(".github/workflows/app-ci.yml");
  const start = workflow.indexOf(`\n  ${name}:\n`);
  if (start < 0) throw new Error(`no job ${name}`);
  const rest = workflow.slice(start + 1);
  const end = rest.slice(1).search(/\n {2}(?:#|[a-z0-9-]+:\n)/);
  return end < 0 ? rest : rest.slice(0, end + 2);
}

/** Checks that each text is there, and in this order. */
function expectOrder(text: string, parts: string[]): void {
  let from = 0;
  for (const part of parts) {
    const at = text.indexOf(part, from);
    expect(at, `${part} after position ${from}`).toBeGreaterThanOrEqual(0);
    from = at + part.length;
  }
}

describe("req-003-stack-voice: the app list", () => {
  it("REQ-002 AC-1: the whiteboard takes 200 tabs a board, by ticket only, from the origin of the page", () => {
    const app = (JSON.parse(read("deploy/proximity/apps.json")) as Apps).apps.whiteboard;
    expect(app).toMatchObject({ clientId: "canvas-web", backendClientId: "whiteboard-backend", entry: "ticket", maxPeople: 200 });
    expect(app?.origins).toContain("http://localhost:5173");
  });
});

describe.skipIf(!dockerPresent())("req-003-stack-voice: Compose", () => {
  it("REQ-001 AC-1: sync-server reaches the service and Keycloak inside the network, with the backend's secret", () => {
    const all = services();
    const environment = all["sync-server"]?.environment;
    expect(environment).toMatchObject({
      PROXIMITY_URL: `http://proximity-server:${all["proximity-server"]?.environment?.PORT}`,
      PROXIMITY_CLIENT_ID: "whiteboard-backend",
      PROXIMITY_CLIENT_SECRET: BACKEND,
      OIDC_TOKEN_URL: "http://keycloak:8080/realms/whiteboard/protocol/openid-connect/token",
    });
    // Keycloak imports the same secret. A second name for it could drift.
    expect(all.keycloak?.environment?.WHITEBOARD_BACKEND_SECRET).toBe(BACKEND);
  });

  it("REQ-002 AC-1: the page's build gets the published address of the service, and the LiveKit address that the service gives out", () => {
    const all = services();
    const args = all["canvas-web"]?.build?.args;
    const service = new URL(args?.VITE_PROXIMITY_URL ?? "");
    expect(service.origin).toBe(args?.VITE_PROXIMITY_URL);
    expect(all["proximity-server"]?.ports?.map((port) => port.published)).toEqual([service.port]);
    // The page's CSP names this address at build time, so any other address blocks the audio.
    expect(args?.VITE_LIVEKIT_URL).toBe(all["proximity-server"]?.environment?.LIVEKIT_PUBLIC_URL);
    expect(args?.VITE_LIVEKIT_URL).toMatch(/^ws:\/\/localhost:\d+$/);
  });

  it("REQ-003 AC-1: no service, setting, or build argument of the old relay stays", () => {
    const all = services();
    expect(Object.keys(all).sort()).toEqual(["canvas-web", "keycloak", "livekit", "mailpit", "postgres", "proximity-server", "sync-server"]);
    const names = Object.values(all).flatMap((service) => Object.keys({ ...service.environment, ...service.build?.args }));
    expect(names.filter((name) => /TURN|ICE_SERVERS|ICE_POLICY/.test(name))).toEqual([]);
  });
});

describe("req-003-stack-voice: files and CI", () => {
  it("REQ-003 AC-1: the workflows, the stack, and its config name no old relay", () => {
    expect(existsSync(`${ROOT}deploy/turn`)).toBe(false);
    for (const path of ["docker-compose.yml", "package.json", "deploy/livekit/livekit.yaml", ".github/workflows/app-ci.yml", ".github/workflows/mutation-nightly.yml", ".github/workflows/ravintio.yml"]) {
      expect(read(path), path).not.toMatch(/TURN_|VITE_ICE|coturn|e2e:turn|relay-check|relay-certs/);
    }
  });

  it("REQ-003 AC-2: the e2e job runs the voice and sign-in suites after it fetches LiveKit and makes the backend's secret", () => {
    const text = job("e2e");
    expectOrder(text, ["scripts/fetch-livekit.sh", "LIVEKIT_BIN=", "run: pnpm --filter canvas-web run e2e:voice\n"]);
    expectOrder(text, ["LIVEKIT_BIN=", "WHITEBOARD_BACKEND_SECRET=$secret", "Start Keycloak", "run: pnpm run e2e:auth\n"]);
    expect(text).not.toContain("continue-on-error");
  });

  it("REQ-003 AC-2: the cross-browser job runs the voice suite in Firefox and WebKit, with sound", () => {
    const text = job("cross-browser");
    expectOrder(text, ["module-null-sink", "scripts/fetch-livekit.sh", "LIVEKIT_BIN=", "playwright test -c playwright.voice.config.ts --project=firefox --project=webkit\n        env:\n          PW_CROSS: \"1\"\n"]);
    expectOrder(text, ["LIVEKIT_BIN=", "WHITEBOARD_BACKEND_SECRET=$secret", "playwright.auth.config.ts --project=firefox --project=webkit"]);
    expect(text).not.toContain("continue-on-error");
  });

  it("REQ-001 AC-1: the compose job gets a ticket inside the running sync-server container", () => {
    const text = job("compose");
    expectOrder(text, ["docker compose up --no-build --detach --wait", "docker compose exec -T sync-server node --experimental-strip-types --input-type=module - < .github/scripts/ticket-smoke.mjs", "docker compose down"]);
    // The check goes through the code of the server, not through a copy of it.
    expect(read(".github/scripts/ticket-smoke.mjs")).toContain("./src/proximity.ts");
  });
});
