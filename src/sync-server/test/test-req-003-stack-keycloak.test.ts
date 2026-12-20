import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
interface RealmClient {
  clientId: string;
  publicClient: boolean;
  directAccessGrantsEnabled: boolean;
  implicitFlowEnabled: boolean;
  attributes: Record<string, string>;
  protocolMappers: { protocolMapper: string; config: Record<string, string> }[];
}

interface Realm {
  realm: string;
  clients: RealmClient[];
  users?: unknown[];
}

const REALM = JSON.parse(readFileSync(`${ROOT}deploy/keycloak/whiteboard-realm.json`, "utf8")) as Realm;

interface ComposeService {
  image?: string;
  command?: string[];
  ports?: { host_ip?: string; published?: string; target?: number }[];
  volumes?: { source: string; target: string; read_only?: boolean }[];
  environment?: Record<string, string>;
  build?: { args?: Record<string, string> };
}

function composeConfig(env: NodeJS.ProcessEnv): { services: Record<string, ComposeService> } | null {
  try {
    const json = execFileSync("docker", ["compose", "config", "--format", "json"], { cwd: ROOT, encoding: "utf8", env, stdio: ["ignore", "pipe", "pipe"] });
    return JSON.parse(json) as { services: Record<string, ComposeService> };
  } catch {
    return null;
  }
}

function dockerPresent(): boolean {
  try {
    execFileSync("docker", ["compose", "version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

describe("req-003-stack-keycloak: realm file", () => {
  it("AC-2: canvas-web is a public PKCE client with the sync-server audience and no secrets", () => {
    const client = REALM.clients.find((c) => c.clientId === "canvas-web");
    expect(REALM.realm).toBe("whiteboard");
    expect(client?.publicClient).toBe(true);
    expect(client?.directAccessGrantsEnabled).toBe(false);
    expect(client?.implicitFlowEnabled).toBe(false);
    expect(client?.attributes["pkce.code.challenge.method"]).toBe("S256");
    const audience = client?.protocolMappers.find((m) => m.protocolMapper === "oidc-audience-mapper");
    expect(audience?.config["included.custom.audience"]).toBe("sync-server");
    expect(REALM.users ?? []).toEqual([]);
    expect(JSON.stringify(REALM)).not.toMatch(/"(secret|password|value)"\s*:/);
  });
});

describe.skipIf(!dockerPresent())("req-003-stack-keycloak: Keycloak in Compose", () => {
  it("AC-1: Compose runs Keycloak 26.4 with the realm, and sync-server checks tokens", () => {
    const config = composeConfig({ ...process.env, KEYCLOAK_ADMIN_PASSWORD: "placeholder" });
    const keycloak = config?.services.keycloak;
    expect(keycloak?.image).toMatch(/^quay\.io\/keycloak\/keycloak:26\.4/);
    expect(keycloak?.command).toContain("--import-realm");
    expect(keycloak?.ports?.[0]).toMatchObject({ host_ip: "127.0.0.1", published: "8080", target: 8080 });
    expect(keycloak?.volumes?.some((v) => v.target.endsWith("/data/import/whiteboard-realm.json") && v.read_only)).toBe(true);
    const sync = config?.services["sync-server"]?.environment;
    expect(sync?.OIDC_ISSUER).toBe("http://localhost:8080/realms/whiteboard");
    expect(sync?.AUTH_DISABLED).toBe("false");
    expect(config?.services["canvas-web"]?.build?.args?.VITE_OIDC_AUTHORITY).toBe("http://localhost:8080/realms/whiteboard");
  });

  it("AC-1: Compose refuses to start without KEYCLOAK_ADMIN_PASSWORD", () => {
    const env = { ...process.env };
    delete env.KEYCLOAK_ADMIN_PASSWORD;
    expect(composeConfig(env)).toBeNull();
  });
});
