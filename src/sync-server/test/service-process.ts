import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { exportJWK, generateKeyPair, SignJWT } from "jose";
import type { OidcSettings } from "../src/auth.ts";
import type { ProximitySettings } from "../src/proximity.ts";
import { json, startStub } from "./proximity-stub.ts";

const ISSUER = "http://issuer.test/realms/whiteboard";

/** Mutation runs copy this package to another folder, so the root is looked up instead of counted. */
function repositoryRoot(): string {
  let folder = dirname(fileURLToPath(import.meta.url));
  while (!existsSync(join(folder, "pnpm-workspace.yaml"))) folder = dirname(folder);
  return folder;
}

/** The real proximity service with the shipped list of apps, and a stand-in for Keycloak. */
export interface ServiceProcess {
  port: number;
  auth: OidcSettings;
  proximity: ProximitySettings;
  /** A token as the page gets it, for both servers. */
  person(userId: string): Promise<string>;
  close(): Promise<void>;
}

export async function startService(): Promise<ServiceProcess> {
  const root = repositoryRoot();
  const pair = await generateKeyPair("RS256");
  const jwk = { ...(await exportJWK(pair.publicKey)), kid: "test-key", alg: "RS256", use: "sig" };
  const sign = (azp: string, subject: string, audience: string[]) =>
    new SignJWT({ azp, name: subject })
      .setProtectedHeader({ alg: "RS256", kid: "test-key" })
      .setSubject(subject)
      .setIssuer(ISSUER)
      .setAudience(audience)
      .setExpirationTime("5m")
      .sign(pair.privateKey);
  const clientSecret = randomBytes(24).toString("base64url");
  const keycloak = await startStub((response, call) => {
    if (call.method === "GET") return json(200, { keys: [jwk] })(response, call);
    const form = new URLSearchParams(call.body);
    if (form.get("client_secret") !== clientSecret) return json(401)(response, call);
    const client = String(form.get("client_id"));
    void sign(client, `service-account-${client}`, ["proximity-chat"]).then((token) =>
      json(200, { access_token: token, expires_in: 300 })(response, call),
    );
  });
  const folder = await mkdtemp(join(tmpdir(), "service-"));
  const child = spawn(process.execPath, ["--experimental-strip-types", join(root, "src/proximity-server/src/main.ts")], {
    cwd: folder,
    env: {
      PATH: String(process.env.PATH),
      PORT: "0",
      APPS_FILE: join(root, "deploy/proximity/apps.json"),
      OIDC_ISSUER: ISSUER,
      OIDC_JWKS_URL: `${keycloak.url}/certs`,
    },
  });
  const exited = new Promise<void>((resolve) => child.once("close", () => resolve()));
  let output = "";
  const port = await new Promise<number>((resolve, reject) => {
    child.stdout.on("data", (chunk: Buffer) => {
      output += String(chunk);
      const found = /"port":(\d+),"msg":"listening"/.exec(output)?.[1];
      if (found) resolve(Number(found));
    });
    void exited.then(() => reject(new Error(`the service stopped: ${output}`)));
  });
  return {
    port,
    auth: { issuer: ISSUER, audience: "sync-server", jwksUrl: `${keycloak.url}/certs` },
    proximity: { url: `http://127.0.0.1:${port}`, tokenUrl: `${keycloak.url}/token`, clientId: "whiteboard-backend", clientSecret },
    person: (userId) => sign("canvas-web", userId, ["sync-server", "proximity-chat"]),
    close: async () => {
      child.kill("SIGTERM");
      await exited;
      await keycloak.close();
      await rm(folder, { recursive: true });
    },
  };
}
