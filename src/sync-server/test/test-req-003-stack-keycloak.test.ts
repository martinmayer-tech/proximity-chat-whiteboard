import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
interface RealmClient {
  clientId: string;
  secret?: string;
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
    // Only the backend client has a secret, and the file holds the name of a variable in its place (ADR-0102).
    const backend = REALM.clients.find((c) => c.clientId === "whiteboard-backend");
    expect(backend?.secret).toBe("${WHITEBOARD_BACKEND_SECRET}");
    expect(JSON.stringify({ ...REALM, clients: REALM.clients.map((c) => ({ ...c, secret: undefined })) })).not.toMatch(/"(secret|password|value)"\s*:/);
    expect(REALM.clients.filter((c) => c.secret !== undefined)).toEqual([backend]);
  });

  it("0000115 req-001-service-sign-in: both clients carry the audience of the proximity service", () => {
    for (const id of ["canvas-web", "whiteboard-backend"]) {
      const client = REALM.clients.find((c) => c.clientId === id);
      expect(client?.protocolMappers.map((m) => m.config["included.custom.audience"])).toContain("proximity-chat");
    }
    // The backend signs in as itself only, so no person can hold its token.
    const backend = REALM.clients.find((c) => c.clientId === "whiteboard-backend");
    expect(backend).toMatchObject({ publicClient: false, serviceAccountsEnabled: true, standardFlowEnabled: false, directAccessGrantsEnabled: false, implicitFlowEnabled: false });
    // A realm file with its own client scopes loses the built-in ones, and with them each person's id and name.
    expect(REALM).not.toHaveProperty("clientScopes");
  });
});

/** Compose needs a value for each. It has no default for any of them. */
const SETTINGS = { KEYCLOAK_ADMIN_PASSWORD: "placeholder", WHITEBOARD_BACKEND_SECRET: "placeholder", LIVEKIT_API_SECRET: "placeholder" };

describe.skipIf(!dockerPresent())("req-003-stack-keycloak: Keycloak in Compose", () => {
  it("AC-1: Compose runs Keycloak 26.4 with the realm, and sync-server checks tokens", () => {
    const config = composeConfig({ ...process.env, ...SETTINGS });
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

  it.each(Object.keys(SETTINGS))("AC-1: Compose refuses to start without %s, or with an empty one", (name) => {
    const env: NodeJS.ProcessEnv = { ...process.env, ...SETTINGS };
    expect(composeConfig(env)).not.toBeNull();
    expect(composeConfig({ ...env, [name]: "" })).toBeNull();
    delete env[name];
    expect(composeConfig(env)).toBeNull();
  });

  it("0000115 req-007-service-in-ci: the proximity service takes the list of apps, and its ports stay on this host", () => {
    const services = composeConfig({ ...process.env, ...SETTINGS })?.services;
    const service = services?.["proximity-server"];
    expect(service?.environment?.OIDC_ISSUER).toBe("http://localhost:8080/realms/whiteboard");
    expect(service?.volumes).toEqual([expect.objectContaining({ target: service?.environment?.APPS_FILE, read_only: true })]);
    for (const port of [...(service?.ports ?? []), ...(services?.livekit?.ports ?? [])]) expect(port.host_ip).toBe("127.0.0.1");
  });
});
