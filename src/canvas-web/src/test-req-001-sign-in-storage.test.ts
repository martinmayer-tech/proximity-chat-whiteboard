import { describe, expect, it, vi } from "vitest";

/** A Web Storage stand-in, one per area. */
class FakeStorage {
  readonly items = new Map<string, string>();
  get length() {
    return this.items.size;
  }
  key(index: number) {
    return [...this.items.keys()][index] ?? null;
  }
  getItem(key: string) {
    return this.items.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.items.set(key, value);
  }
  removeItem(key: string) {
    this.items.delete(key);
  }
}

const session = new FakeStorage();
const local = new FakeStorage();
const place = { origin: "https://board.test", href: "https://board.test/#plan", assign: vi.fn((url: string) => void (place.href = url)) };
const page = Object.assign(new EventTarget(), { location: place, sessionStorage: session, localStorage: local });
Object.assign(page, { self: page });
vi.stubGlobal("window", page);
vi.stubGlobal("self", page);
vi.stubGlobal("location", place);
vi.stubGlobal("sessionStorage", session);
vi.stubGlobal("localStorage", local);

const { createUserManager } = await import("./auth.ts");
const config = { authority: "https://idp.test", clientId: "canvas-web" };
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

describe("req-001-session-continuity: the sign-in secret stays in the tab", () => {
  it("AC-1: the PKCE verifier uses session storage, and the return in the same tab signs in", async () => {
    const exchanged: string[] = [];
    const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
    const now = Math.floor(Date.now() / 1000);
    const idToken = `${encode({ alg: "none" })}.${encode({ iss: config.authority, sub: "sub-1", aud: "canvas-web", iat: now, exp: now + 300 })}.x`;
    vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
      const token = String(url).endsWith("/token");
      if (token) exchanged.push(new URLSearchParams(init?.body as string).get("code_verifier") ?? "");
      const body = token
        ? { access_token: "at", id_token: idToken, token_type: "Bearer", expires_in: 300, scope: "openid profile" }
        : { issuer: config.authority, authorization_endpoint: `${config.authority}/auth`, token_endpoint: `${config.authority}/token` };
      return Promise.resolve(new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } }));
    });

    // The redirect leaves the page, so its promise never settles.
    void createUserManager(config).signinRedirect({ state: { hash: "#plan" } });
    await vi.waitFor(() => expect(place.assign).toHaveBeenCalled());
    const state = new URL(place.href).searchParams.get("state")!;
    const stored = [...session.items.values()].filter((value) => value.includes("code_verifier"));
    expect(local.items.size).toBe(0);
    expect(stored).toHaveLength(1);

    place.href = `https://board.test/?code=abc&state=${state}`;
    const returned = createUserManager(config);
    const user = await returned.signinRedirectCallback();
    expect(user.access_token).toBe("at");
    expect(user.state).toEqual({ hash: "#plan" });
    expect(exchanged[0]).not.toBe("");
    // The state is used up, and only the user stays.
    expect([...session.items.values()].some((value) => value.includes("code_verifier"))).toBe(false);

    // A later stale-state sweep shares the store, and it keeps the signed-in user.
    await returned.clearStaleState();
    await settle();
    expect((await returned.getUser())?.access_token).toBe("at");
    await returned.removeUser();
  });

  it("AC-1: renewal starts a minute before the token expires", () => {
    const { settings } = createUserManager(config);
    expect(settings.automaticSilentRenew).toBe(true);
    expect(settings.accessTokenExpiringNotificationTimeInSeconds).toBe(60);
  });
});
