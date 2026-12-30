import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { SignJWT } from "jose";
import { randomBytes } from "node:crypto";
import { parseApps } from "../src/apps.ts";
import { cleanName, createTokenCheck } from "../src/auth.ts";
import type { App, TokenCheck } from "../src/types.ts";
import { APPS_JSON } from "./http-harness.ts";
import { AUDIENCE, ISSUER, startIssuer, type Issuer } from "./issuer.ts";

const unauthorised = { status: 401, code: "unauthorised" };

describe("req-001-token-check", () => {
  let issuer: Issuer;
  let apps: App[];
  let board: App;
  let check: TokenCheck;
  beforeAll(async () => {
    issuer = await startIssuer();
    apps = parseApps(JSON.stringify(APPS_JSON));
    board = apps[0] as App;
    check = createTokenCheck(issuer.settings, apps);
  });
  afterAll(() => issuer.close());

  it("maps a token to its app, role, person, and expiry", async () => {
    const expires = Math.floor(Date.now() / 1000) + 90;
    const caller = await check(await issuer.person(board, "ada", { name: "Ada L", expires }));
    expect(caller).toEqual({ app: board, role: "person", userId: "ada", name: "Ada L", expiresAt: expires * 1000 });
    const backend = await check(await issuer.backend(apps[1] as App));
    expect(backend).toMatchObject({ role: "backend", userId: "service-lobby" });
    expect(backend.app.id).toBe("lobby");
  });

  it("accepts the issuer with a trailing slash, and an audience in a list", async () => {
    await expect(check(await issuer.person(board, "ada", { issuer: `${ISSUER}/` }))).resolves.toMatchObject({ userId: "ada" });
    await expect(check(await issuer.person(board, "ada", { audience: ["account", AUDIENCE] }))).resolves.toMatchObject({ userId: "ada" });
    const slashed = createTokenCheck({ ...issuer.settings, issuer: `${ISSUER}/` }, apps);
    await expect(slashed(await issuer.person(board, "ada"))).resolves.toMatchObject({ userId: "ada" });
  });

  it.each([
    ["another audience", { audience: "account" }],
    ["no audience", { audience: null }],
    ["another issuer", { issuer: "http://other.test" }],
    ["no issuer", { issuer: null }],
    ["a past expiry", { expires: 1000 }],
    ["no expiry", { expires: null }],
    ["a forged signature", { forged: true }],
  ])("refuses a token with %s", async (_what, options) => {
    await expect(check(await issuer.person(board, "ada", options))).rejects.toMatchObject(unauthorised);
  });

  it("refuses a token with a bad subject", async () => {
    for (const subject of [null, "", "a".repeat(129), "zoë", "a\nb"]) {
      await expect(check(await issuer.token("board-web", subject, { name: "x" }))).rejects.toMatchObject(unauthorised);
    }
    const longest = "a".repeat(128);
    await expect(check(await issuer.person(board, longest))).resolves.toMatchObject({ userId: longest });
  });

  it("refuses text that is no compact token, and a token past 8 KiB", async () => {
    for (const text of [undefined, "", "abc", "a.b", "a.b.c", "a.b.c.d", " a.b.c"]) await expect(check(text)).rejects.toMatchObject(unauthorised);
    const big = await issuer.person(board, "ada", { name: "n".repeat(8192) });
    await expect(check(big)).rejects.toMatchObject(unauthorised);
  });

  it("refuses a token that a shared secret signed", async () => {
    const token = await new SignJWT({ azp: "board-web" })
      .setProtectedHeader({ alg: "HS256", kid: "test-key" })
      .setSubject("ada").setIssuer(ISSUER).setAudience(AUDIENCE).setExpirationTime("5m")
      .sign(randomBytes(32));
    await expect(check(token)).rejects.toMatchObject(unauthorised);
  });

  it("refuses an unlisted app, and a token that names none", async () => {
    for (const azp of ["stranger", "board", null, "__proto__"]) {
      await expect(check(await issuer.token(azp, "ada"))).rejects.toMatchObject({ status: 403, code: "unknown-app" });
    }
  });

  it("tells a key server outage from a bad token", async () => {
    const fresh = createTokenCheck(issuer.settings, apps);
    const token = await issuer.person(board, "ada");
    issuer.setDown(true);
    try {
      await expect(fresh(token)).rejects.toMatchObject({ status: 503, code: "auth-unavailable" });
      await expect(fresh("abc")).rejects.toMatchObject(unauthorised);
    } finally {
      issuer.setDown(false);
    }
    await expect(fresh(token)).resolves.toMatchObject({ userId: "ada" });
  });

  it("falls back from the name to the username, then to the id", async () => {
    const name = async (options: object) => (await check(await issuer.person(board, "id-1", options))).name;
    expect(await name({ name: "Ada", preferredUsername: "ada" })).toBe("Ada");
    expect(await name({ name: null, preferredUsername: "ada" })).toBe("ada");
    expect(await name({ name: "\u202e \u0007", preferredUsername: "ada" })).toBe("ada");
    expect(await name({ name: 7, preferredUsername: {} })).toBe("id-1");
  });

  it("never shows a name that holds an @, since it may be an email address", async () => {
    const name = async (options: object) => (await check(await issuer.person(board, "id-1", options))).name;
    expect(await name({ name: null, preferredUsername: "ada@example.com" })).toBe("id-1");
    expect(await name({ name: "ada@example.com", preferredUsername: "ada" })).toBe("ada");
  });

  it("cleans a name", () => {
    expect(cleanName("A\u0000d\u202ea\u2066\u200f\u061c\u007f\u0085")).toBe("Ada");
    expect(cleanName("  Ada L  ")).toBe("Ada L");
    expect(cleanName("a\u2028b\u2029c\ud800d")).toBe("abcd");
    expect(cleanName("A\u200bd\u200da\ufeff")).toBe("Ada");
    expect(cleanName("\u200b\u2060")).toBe("");
    // A joined emoji falls apart, since its joiner could also hide in a name.
    expect(cleanName("👩\u200d💻")).toBe("👩💻");
    expect(cleanName("x".repeat(101))).toBe("x".repeat(100));
    expect(cleanName("😀".repeat(101))).toBe("😀".repeat(100));
    expect(cleanName(undefined)).toBe("");
  });
});
