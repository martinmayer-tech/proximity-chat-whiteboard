// Checks the Compose stack in CI: a real Keycloak token of the app's backend works, and a foreign one doesn't (ADR-0102).
// Usage: node --experimental-strip-types scripts/stack-smoke.ts
const KEYCLOAK = "http://localhost:8080";
const SERVICE = "http://127.0.0.1:1300";

async function accessToken(realm: string, form: Record<string, string>): Promise<string> {
  const response = await fetch(`${KEYCLOAK}/realms/${realm}/protocol/openid-connect/token`, { method: "POST", body: new URLSearchParams(form) });
  if (!response.ok) throw new Error(`Keycloak answered ${response.status} for realm ${realm}`);
  return ((await response.json()) as { access_token: string }).access_token;
}

async function expectStatus(status: number, path: string, token: string | undefined, init: RequestInit = {}): Promise<unknown> {
  const headers = { ...(token ? { Authorization: `Bearer ${token}` } : {}), "Content-Type": "application/json" };
  const response = await fetch(`${SERVICE}${path}`, { ...init, headers });
  if (response.status !== status) throw new Error(`${init.method ?? "GET"} ${path} answered ${response.status}, not ${status}`);
  return response.json();
}

const secret = process.env.WHITEBOARD_BACKEND_SECRET;
const password = process.env.KEYCLOAK_ADMIN_PASSWORD;
if (!secret || !password) throw new Error("set WHITEBOARD_BACKEND_SECRET and KEYCLOAK_ADMIN_PASSWORD");

const backend = await accessToken("whiteboard", { grant_type: "client_credentials", client_id: "whiteboard-backend", client_secret: secret });
const me = (await expectStatus(200, "/api/v1/me", backend)) as { app: string; role: string };
if (me.app !== "whiteboard" || me.role !== "backend") throw new Error("the service did not know the backend of the whiteboard");
const ticket = { method: "POST", body: JSON.stringify({ userId: "smoke" }) };
const issued = (await expectStatus(201, "/api/v1/spaces/smoke/tickets", backend, ticket)) as { ticket?: string };
if (!issued.ticket) throw new Error("the service gave no ticket");

// The master realm signs with other keys, and its token names another audience.
const foreign = await accessToken("master", { grant_type: "password", client_id: "admin-cli", username: "admin", password });
await expectStatus(401, "/api/v1/me", foreign);
await expectStatus(401, "/api/v1/me", undefined);
console.log("the proximity service accepts tokens for its own audience only");
