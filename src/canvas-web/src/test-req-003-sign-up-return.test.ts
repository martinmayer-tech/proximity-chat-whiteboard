import { ErrorResponse, type UserManager } from "oidc-client-ts";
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
const expired = (userState: unknown) => new ErrorResponse({ error: "temporarily_unavailable", error_description: "authentication_expired", userState });

/** Loads the page on a callback that fails with the error. */
async function returnWith(error: Error, search = "?error=temporarily_unavailable&error_description=authentication_expired&state=s") {
  place.search = search;
  place.hash = "";
  const signinRedirect = vi.fn(() => Promise.resolve());
  const manager = {
    getUser: () => Promise.resolve(null),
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
  it("AC-1: an expired sign-in starts again with the invite", async () => {
    const page = await returnWith(expired({ hash: INVITE }));
    expect(page.signinRedirect).toHaveBeenCalledExactlyOnceWith({ state: { hash: INVITE, retried: true } });
    expect(page.view().status).toBe("loading");
  });

  it("AC-3: a second expiry stops, and Sign in still knows the board", async () => {
    const page = await returnWith(expired({ hash: INVITE, retried: true }));
    expect(page.signinRedirect).not.toHaveBeenCalled();
    expect(page.view()).toMatchObject({ status: "signed-out", startedElsewhere: false });
    expect(place).toMatchObject({ search: "", hash: INVITE });
    expect(events).toEqual(["hashchange"]);
  });

  it("another refusal shows Sign in at once and keeps the board", async () => {
    const page = await returnWith(new ErrorResponse({ error: "access_denied", userState: { hash: "#team-a" } }), "?error=access_denied&state=s");
    expect(page.signinRedirect).not.toHaveBeenCalled();
    expect(page.view().status).toBe("signed-out");
    expect(place.hash).toBe("#team-a");
  });

  it("a retry that can't reach Keycloak shows Sign in", async () => {
    place.hash = "";
    const signinRedirect = vi.fn(() => Promise.reject(new Error("offline")));
    place.search = "?error=temporarily_unavailable&error_description=authentication_expired&state=s";
    const manager = {
      signinRedirectCallback: () => Promise.reject(expired({ hash: INVITE })),
      signinRedirect,
      events: new Proxy({}, { get: () => () => undefined }),
    } as unknown as UserManager;
    const view = () => render(() => useAuth(manager));
    view();
    await settle();
    expect(view().status).toBe("signed-out");
    expect(place.hash).toBe(INVITE);
  });

  it("AC-2: a tab with no record of the sign-in says so", async () => {
    const page = await returnWith(new Error("No matching state found in storage"), "?code=a&state=s");
    expect(page.signinRedirect).not.toHaveBeenCalled();
    expect(page.view()).toMatchObject({ status: "signed-out", startedElsewhere: true });
    expect(place.search).toBe("");
  });
});
