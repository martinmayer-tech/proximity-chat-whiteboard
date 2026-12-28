import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { User, UserManager } from "oidc-client-ts";

type Listener = (user: User) => void;

// A tiny hook runtime stands in for React. The node test run has no DOM.
const hooks: { state: unknown; cleanup?: () => void } = { state: undefined };
vi.mock("react", () => ({
  useState: (initial: unknown) => {
    if (hooks.state === "unset") hooks.state = initial;
    return [hooks.state, (next: unknown) => (hooks.state = next)];
  },
  useMemo: (make: () => unknown) => make(),
  useEffect: (effect: () => () => void) => {
    if (!hooks.cleanup) hooks.cleanup = effect();
  },
}));

const built: { options?: Record<string, unknown>; store?: unknown } = {};
vi.mock("oidc-client-ts", () => ({
  UserManager: class {
    constructor(options: Record<string, unknown>) {
      built.options = options;
    }
  },
  WebStorageStateStore: class {
    constructor(options: { store: unknown }) {
      built.store = options.store;
    }
  },
}));

const cleared = vi.fn<(subject: string, board: string, store: unknown) => Promise<void>>(() => Promise.resolve())
vi.mock("./offline-copy.ts", () => ({ clearOfflineCopies: cleared }));

const session = { name: "session" };
const replaceState = vi.fn();
const dispatchEvent = vi.fn();
vi.stubGlobal("sessionStorage", session);
vi.stubGlobal("indexedDB", { name: "idb" });
vi.stubGlobal("history", { replaceState });
vi.stubGlobal("window", { dispatchEvent });
vi.stubGlobal(
  "HashChangeEvent",
  class {
    constructor(public type: string) {}
  },
);
const place = { origin: "https://board.test", search: "", pathname: "/", hash: "#plan" };
vi.stubGlobal("location", place);

const { authConfig, createUserManager, displayName, useAuth } = await import("./auth.ts");

function fakeUser(profile: Record<string, string>, expired = false): User {
  return { profile: { sub: "sub-1", ...profile }, expired, access_token: "tok", state: undefined } as unknown as User;
}

function fakeManager(stored: User | null) {
  const listeners: Record<string, Listener[]> = { loaded: [], unloaded: [], signedOut: [], renewError: [] };
  const on = (key: string) => (fn: Listener) => listeners[key]?.push(fn);
  const off = (key: string) => (fn: Listener) => (listeners[key] = (listeners[key] ?? []).filter((f) => f !== fn));
  const manager = {
    settings: { stateStore: { get: vi.fn(() => Promise.resolve<string | null>(JSON.stringify({ data: {} }))) } },
    getUser: vi.fn(() => Promise.resolve(stored)),
    signinRedirectCallback: vi.fn(() => Promise.resolve(fakeUser({ name: "Cb" }))),
    signinRedirect: vi.fn(() => Promise.resolve()),
    signoutRedirect: vi.fn(() => Promise.resolve()),
    removeUser: vi.fn(() => Promise.resolve()),
    events: {
      addUserLoaded: on("loaded"),
      addUserUnloaded: on("unloaded"),
      addUserSignedOut: on("signedOut"),
      addSilentRenewError: on("renewError"),
      removeUserLoaded: off("loaded"),
      removeUserUnloaded: off("unloaded"),
      removeUserSignedOut: off("signedOut"),
      removeSilentRenewError: off("renewError"),
    },
  };
  return { manager, listeners, typed: manager as unknown as UserManager };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  hooks.state = "unset";
  hooks.cleanup = undefined;
  place.search = "";
  replaceState.mockClear();
  dispatchEvent.mockClear();
});
afterEach(() => {
  vi.unstubAllEnvs();
});

describe("req-001-page-tests: auth config and helpers", () => {
  it("AC-1: no authority means sign-in is off", () => {
    vi.stubEnv("VITE_OIDC_AUTHORITY", "");
    expect(authConfig()).toBeNull();
  });

  it("AC-1: an authority yields the config with the default client id", () => {
    vi.stubEnv("VITE_OIDC_AUTHORITY", "https://idp.test");
    vi.stubEnv("VITE_OIDC_CLIENT_ID", "");
    expect(authConfig()).toEqual({ authority: "https://idp.test", clientId: "canvas-web" });
  });

  it("AC-1: the manager redirects home and keeps users in session storage", () => {
    createUserManager({ authority: "https://idp.test", clientId: "c" });
    expect(built.options).toMatchObject({
      authority: "https://idp.test",
      client_id: "c",
      redirect_uri: "https://board.test/",
      post_logout_redirect_uri: "https://board.test/",
      response_type: "code",
    });
    expect(built.store).toBe(session);
  });

  it("AC-1: the display name falls back from name to username to subject", () => {
    expect(displayName(fakeUser({ name: "Ann", preferred_username: "ann" }))).toBe("Ann");
    expect(displayName(fakeUser({ preferred_username: "ann" }))).toBe("ann");
    expect(displayName(fakeUser({}))).toBe("sub-1");
  });
});

describe("req-001-page-tests: the useAuth hook", () => {
  it("AC-1: starts loading, then signs out with no stored user", async () => {
    const { manager, typed } = fakeManager(null);
    expect(useAuth(typed).status).toBe("loading");
    await settle();
    const state = useAuth(typed);
    if (state.status !== "signed-out") throw new Error("expected signed-out");
    state.signIn();
    expect(manager.signinRedirect).toHaveBeenCalledWith({ state: { hash: "#plan" } });
  });

  it("AC-1: an expired stored user counts as signed out", async () => {
    const { typed } = fakeManager(fakeUser({}, true));
    useAuth(typed);
    await settle();
    expect(useAuth(typed).status).toBe("signed-out");
  });

  it("AC-1: a stored user signs in and exposes token, expiry and sign-out", async () => {
    const { manager, typed } = fakeManager(fakeUser({ name: "Ann" }));
    useAuth(typed);
    await settle();
    const state = useAuth(typed);
    if (state.status !== "signed-in") throw new Error("expected signed-in");
    expect(state.user.profile.name).toBe("Ann");
    expect(await state.accessToken()).toBe("tok");
    state.expire();
    expect(manager.removeUser).toHaveBeenCalled();
    state.signOut();
    await settle();
    expect(cleared).toHaveBeenCalledWith("sub-1", "board:plan", { name: "idb" });
    expect(manager.signoutRedirect).toHaveBeenCalled();
  });

  it("AC-1: the access token is empty once the user is gone", async () => {
    const { manager, typed } = fakeManager(fakeUser({}));
    useAuth(typed);
    await settle();
    const state = useAuth(typed);
    if (state.status !== "signed-in") throw new Error("expected signed-in");
    manager.getUser.mockResolvedValueOnce(null);
    expect(await state.accessToken()).toBe("");
  });

  it("AC-1: a callback completes sign-in and restores the hash", async () => {
    place.search = "?code=a&state=b";
    const { manager, typed } = fakeManager(null);
    manager.settings.stateStore.get.mockResolvedValueOnce(JSON.stringify({ data: { hash: "#x" } }));
    useAuth(typed);
    await settle();
    expect(replaceState).toHaveBeenCalledWith(null, "", "/#x");
    expect(dispatchEvent).toHaveBeenCalledTimes(1);
    expect(useAuth(typed).status).toBe("signed-in");
  });

  it("AC-1: a callback with no state hash keeps the bare path", async () => {
    place.search = "?code=a&state=b";
    const { typed } = fakeManager(null);
    useAuth(typed);
    await settle();
    expect(replaceState).toHaveBeenCalledWith(null, "", "/");
  });

  it("AC-1: a failed callback signs out and clears the query", async () => {
    place.search = "?code=a&state=b";
    const { manager, typed } = fakeManager(null);
    manager.signinRedirectCallback.mockRejectedValueOnce(new Error("bad"));
    useAuth(typed);
    await settle();
    expect(replaceState).toHaveBeenCalledWith(null, "", "/");
    expect(useAuth(typed).status).toBe("signed-out");
  });

  it("AC-1: manager events update the user and cleanup removes them", async () => {
    const { listeners, typed } = fakeManager(null);
    useAuth(typed);
    await settle();
    listeners.loaded?.[0]?.(fakeUser({ name: "Bo" }));
    expect(useAuth(typed).status).toBe("signed-in");
    listeners.renewError?.[0]?.(fakeUser({}));
    expect(useAuth(typed).status).toBe("signed-out");
    hooks.cleanup?.();
    expect(listeners.loaded).toHaveLength(0);
    expect(listeners.unloaded).toHaveLength(0);
    expect(listeners.signedOut).toHaveLength(0);
    expect(listeners.renewError).toHaveLength(0);
  });

  it("AC-1: a load that ends after cleanup leaves the state alone", async () => {
    const { typed } = fakeManager(fakeUser({}));
    useAuth(typed);
    hooks.cleanup?.();
    await settle();
    expect(useAuth(typed).status).toBe("loading");
  });
});
