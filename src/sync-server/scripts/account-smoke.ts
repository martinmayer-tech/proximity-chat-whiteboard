// Checks the Compose stack in CI: Keycloak mail reaches the local inbox, and accounts outlive the container (ADR-0094).
// Usage: node --experimental-strip-types scripts/account-smoke.ts write|read
import { readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const KEYCLOAK = "http://localhost:8080";
const INBOX = "http://localhost:8025";
const ADDRESS = "smoke@example.test";
const ID_FILE = join(tmpdir(), "account-smoke-id");

async function call(url: string, init: RequestInit = {}): Promise<Response> {
  const response = await fetch(url, init);
  if (!response.ok) throw new Error(`${init.method ?? "GET"} ${url} answered ${response.status}`);
  return response;
}

async function adminHeaders(): Promise<Record<string, string>> {
  const body = new URLSearchParams({
    grant_type: "password",
    client_id: "admin-cli",
    username: "admin",
    password: process.env.KEYCLOAK_ADMIN_PASSWORD ?? "",
  });
  const response = await call(`${KEYCLOAK}/realms/master/protocol/openid-connect/token`, { method: "POST", body });
  const { access_token: token } = (await response.json()) as { access_token: string };
  return { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
}

const users = `${KEYCLOAK}/admin/realms/whiteboard/users`;

async function write(): Promise<void> {
  const headers = await adminHeaders();
  const account = { username: "smoke", email: ADDRESS, firstName: "Smoke", lastName: "Tester", enabled: true };
  const created = await call(users, { method: "POST", headers, body: JSON.stringify(account) });
  const id = created.headers.get("location")?.split("/").pop() ?? "";
  await call(`${users}/${id}/send-verify-email`, { method: "PUT", headers });
  const inbox = (await (await call(`${INBOX}/api/v1/search?query=${encodeURIComponent(`to:${ADDRESS}`)}`)).json()) as { messages: unknown[] };
  if (inbox.messages.length !== 1) throw new Error(`the inbox holds ${inbox.messages.length} mails, not 1`);
  writeFileSync(ID_FILE, id);
  console.log("the inbox holds the mail");
}

async function read(): Promise<void> {
  const id = readFileSync(ID_FILE, "utf8");
  const response = await call(`${users}/${id}`, { headers: await adminHeaders() });
  const { email } = (await response.json()) as { email: string };
  if (email !== ADDRESS) throw new Error("the account changed");
  console.log("the account kept its id");
}

const step = { write, read }[process.argv[2] ?? ""];
if (!step) throw new Error("usage: account-smoke.ts write|read");
await step();
