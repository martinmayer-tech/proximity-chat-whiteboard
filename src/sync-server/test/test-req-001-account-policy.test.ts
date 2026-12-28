import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8");
const realm = JSON.parse(read("deploy/keycloak/whiteboard-realm.json")) as Record<string, unknown> & { smtpServer?: Record<string, string> };
const compose = read("docker-compose.yml");

/** The block of one Compose service, up to the next service or top-level key. */
function service(name: string): string {
  const start = compose.indexOf(`\n  ${name}:\n`);
  if (start < 0) return "";
  const rest = compose.slice(start + 1);
  const end = rest.slice(1).search(/\n {2}[a-z-]+:\n|\n[a-z]/);
  return end < 0 ? rest : rest.slice(0, end + 1);
}

describe("req-001-account-policy: the realm file", () => {
  it("AC-1: a new account proves its email address within an hour", () => {
    expect(realm.verifyEmail).toBe(true);
    expect(realm.attributes).toEqual({ "actionTokenGeneratedByUserLifespan.verify-email": "3600" });
  });

  it("AC-2: a password holds 12 characters and matches neither name nor address", () => {
    expect(realm.passwordPolicy).toBe("length(12) and notUsername(undefined) and notEmail(undefined)");
  });

  it("AC-3: 10 failures start a wait of 1 to 15 minutes, never a permanent lock", () => {
    expect(realm).toMatchObject({ bruteForceProtected: true, permanentLockout: false, failureFactor: 10, waitIncrementSeconds: 60, maxFailureWaitSeconds: 900 });
  });
});

describe("req-002-local-accounts: mail and kept accounts in Compose", () => {
  it("AC-1: the environment names the mail server, and Compose names the local inbox", () => {
    expect(realm.smtpServer).toEqual({
      host: "${SMTP_HOST:localhost}",
      port: "${SMTP_PORT:1025}",
      from: "${SMTP_FROM:whiteboard@example.test}",
      fromDisplayName: "Proximity Chat Whiteboard",
      starttls: "${SMTP_STARTTLS:false}",
    });
    expect(service("keycloak")).toContain("SMTP_HOST: ${SMTP_HOST:-mailpit}");
  });

  it("AC-2: a named volume keeps the Keycloak data", () => {
    expect(service("keycloak")).toMatch(/\n {6}- keycloakdata:\/opt\/keycloak\/data\n/);
    expect(compose).toMatch(/\nvolumes:\n(?: {2}\w+:\n)* {2}keycloakdata:\n/);
  });

  it("AC-3: the inbox runs locked down and publishes its page on the loopback address only", () => {
    const inbox = service("mailpit");
    expect(inbox).toMatch(/\n {4}image: ghcr\.io\/axllent\/mailpit:\S+@sha256:[0-9a-f]{64}\n/);
    for (const line of ["read_only: true", "cap_drop: [ALL]", 'security_opt: ["no-new-privileges:true"]', 'user: "65534:65534"']) {
      expect(inbox).toContain(`\n    ${line}\n`);
    }
    expect([...inbox.matchAll(/^ {6}- "([\d.:]+)"$/gm)].map((match) => match[1])).toEqual(["127.0.0.1:8025:8025"]);
  });
});
