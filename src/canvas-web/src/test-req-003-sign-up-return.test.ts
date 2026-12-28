import { ErrorResponse, type User, type UserManager } from "oidc-client-ts";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, resetHooks } from "./hook-runtime.ts";
vi.mock("react", async () => (await import("./hook-runtime.ts")).fakeReact);

const place = { origin: "https://board.test", pathname: "/", search: "", hash: "" };
const events: string[] = [];
vi.stubGlobal("location", place);
vi.stubGlobal("window", { dispatchEvent: (event: { type: string }) => events.push(event.type) });
vi.stubGlobal("HashChangeEvent", class { constructor(public type: string) {} });
vi.stubGlobal("history", {
  replaceState: (_state: unknown, _title: string, url: string) => {
    const next = new URL(url, place.origin);
    Object.assign(place, { search: next.search, hash: next.hash });
  },
});
const { useAuth } = await import("./auth.ts");

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
const INVITE = `#team-a?invite=${"c".repeat(43)}`;

const EXPIRED = "?error=temporarily_unavailable&error_description=authentication_expired&state=s";

interface Return {
  error: Error;
  /** The sign-in that this tab started, or null when another tab did. */
  started: { hash?: string; retried?: boolean } | null;
  search?: string;
  hash?: string;
  stored?: User;
  redirect?: () => Promise<void>;
}

/** Loads the page on a callback that fails with the error. */
async function returnWith({ error, started, search = EXPIRED, hash = "", stored, redirect = () => new Promise(() => undefined) }: Return) {
  Object.assign(place, { search, hash });
  const signinRedirect = vi.fn(redirect);
  const manager = {
    settings: { stateStore: { get: (id: string) => Promise.resolve(id === "s" && started ? JSON.stringify({ id, data: started }) : null) } },
    getUser: () => Promise.resolve(stored ?? null),
    signinRedirectCallback: () => Promise.reject(error),
    signinRedirect,
    events: new Proxy({}, { get: () => () => undefined }),
  } as unknown as UserManager;
  const view = () => render(() => useAuth(manager));
  view();
  await settle();
  return { signinRedirect, view };
}

beforeEach(() => {
  resetHooks();
  events.length = 0;
});

describe("req-003-sign-up-return: a sign-in that a mail step interrupted", () => {
  const expired = new ErrorResponse({ error: "temporarily_unavailable", error_description: "authentication_expired" });
  const unknown = new Error("No matching state found in storage");

  it("AC-1: an expired sign-in starts again with the invite", async () => {
    const page = await returnWith({ error: expired, started: { hash: INVITE } });
    expect(page.signinRedirect).toHaveBeenCalledExactlyOnceWith({ state: { hash: INVITE, retried: true } });
    expect(page.view().status).toBe("loading");
  });

  it("AC-1: a code that Keycloak refuses starts sign-in again with the invite", async () => {
    // Keycloak mixes up the PKCE challenges when two tabs sign in at once.
    const refused = new ErrorResponse({ error: "invalid_grant", error_description: "PKCE verification failed: Code mismatch" });
    const page = await returnWith({ error: refused, started: { hash: INVITE }, search: "?code=a&state=s" });
    expect(page.signinRedirect).toHaveBeenCalledExactlyOnceWith({ state: { hash: INVITE, retried: true } });
  });

  it("Back from the second sign-in shows Sign in, not an empty page", async () => {
    const page = await returnWith({ error: expired, started: { hash: INVITE }, redirect: () => Promise.resolve() });
    expect(page.view().status).toBe("signed-out");
    expect(place.hash).toBe(INVITE);
  });

  it("AC-3: a second expiry stops, and Sign in still knows the board", async () => {
    const page = await returnWith({ error: expired, started: { hash: INVITE, retried: true } });
    expect(page.signinRedirect).not.toHaveBeenCalled();
    expect(page.view()).toMatchObject({ status: "signed-out", startedElsewhere: false });
    expect(place).toMatchObject({ search: "", hash: INVITE });
    expect(events).toEqual(["hashchange"]);
  });

  it.each([
    ["another refusal", new ErrorResponse({ error: "access_denied" }), "?error=access_denied&state=s"],
    ["a code exchange that fails", new TypeError("Failed to fetch"), "?code=a&state=s"],
  ])("%s shows Sign in at once and keeps the invite", async (_name, error, search) => {
    const page = await returnWith({ error, started: { hash: INVITE }, search });
    expect(page.signinRedirect).not.toHaveBeenCalled();
    expect(page.view()).toMatchObject({ status: "signed-out", startedElsewhere: false });
    expect(place).toMatchObject({ search: "", hash: INVITE });
  });

  it("a retry that can't reach Keycloak shows Sign in", async () => {
    const page = await returnWith({ error: expired, started: { hash: INVITE }, redirect: () => Promise.reject(new Error("offline")) });
    expect(page.view().status).toBe("signed-out");
    expect(place.hash).toBe(INVITE);
  });

  it("AC-2: a tab with no record of the sign-in says so", async () => {
    const page = await returnWith({ error: unknown, started: null, search: "?code=a&state=s" });
    expect(page.signinRedirect).not.toHaveBeenCalled();
    expect(page.view()).toMatchObject({ status: "signed-out", startedElsewhere: true });
    expect(place.search).toBe("");
  });

  it("a made-up callback link keeps the session and the board address", async () => {
    const stored = { expired: false, access_token: "tok", profile: { sub: "ada" } } as unknown as User;
    const page = await returnWith({ error: unknown, started: null, search: "?error=x&state=y", hash: INVITE, stored });
    expect(page.view().status).toBe("signed-in");
    expect(place).toMatchObject({ search: "", hash: INVITE });
  });
});
