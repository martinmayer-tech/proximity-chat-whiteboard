import { beforeEach, describe, expect, it, vi } from "vitest";
import type { UserManager } from "oidc-client-ts";
import type { AgentTokenRecord } from "./agent-tokens.ts";
import { find, render, resetHooks, type Element } from "./hook-runtime.ts";

vi.mock("react", async () => (await import("./hook-runtime.ts")).fakeReact);
vi.mock("./board-view.ts", () => ({ BoardView: class {} }));
vi.mock("./offline-copy.ts", () => ({ clearOfflineCopies: () => Promise.resolve(), offlineCopyName: () => "copy" }));

const lists: Array<{ resolve: (records: AgentTokenRecord[]) => void; reject: (error: unknown) => void }> = [];
vi.mock("./agent-tokens.ts", async (original) => ({
  ...(await original<typeof import("./agent-tokens.ts")>()),
  createTokenClient: () => ({
    list: () => new Promise<AgentTokenRecord[]>((resolve, reject) => lists.push({ resolve, reject })),
    issue: () => Promise.resolve({ token: "t" }),
    revoke: () => Promise.resolve(),
  }),
}));

const managers: ReturnType<typeof fakeManager>[] = [];
const user = (token: string) => ({ profile: { sub: "sub-1", name: "Ann" }, expired: false, access_token: token });
function fakeManager() {
  const current = { user: user("old") };
  const loaded = new Set<(next: unknown) => void>();
  const none = () => {};
  return {
    current,
    loaded,
    getUser: () => Promise.resolve(current.user),
    removeUser: vi.fn(() => Promise.resolve()),
    events: {
      addUserLoaded: (fn: (next: unknown) => void) => loaded.add(fn),
      removeUserLoaded: (fn: (next: unknown) => void) => loaded.delete(fn),
      addUserUnloaded: none,
      removeUserUnloaded: none,
      addUserSignedOut: none,
      removeUserSignedOut: none,
      addSilentRenewError: none,
      removeSilentRenewError: none,
    },
    renew(token: string) {
      current.user = user(token);
      for (const fn of [...loaded]) fn(current.user);
    },
  };
}
vi.mock("oidc-client-ts", () => ({
  WebStorageStateStore: class {},
  UserManager: class {
    constructor() {
      const made = fakeManager();
      managers.push(made);
      return made;
    }
  },
}));

vi.stubEnv("VITE_OIDC_AUTHORITY", "https://idp.test");
vi.stubGlobal("location", { origin: "https://board.test", protocol: "https:", hostname: "board.test", search: "", pathname: "/", hash: "#plan" });
vi.stubGlobal("window", new EventTarget());
vi.stubGlobal("sessionStorage", {});
const { App } = await import("./App.tsx");
const { useAuth } = await import("./auth.ts");
const { TokenPanel } = await import("./TokenPanel.tsx");
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  resetHooks();
  lists.length = 0;
});

describe("req-001-session-continuity: a renewal keeps the page's identities", () => {
  it("AC-1: the session callbacks stay the same objects and read the current user", async () => {
    const manager = fakeManager();
    const signedIn = () => {
      const state = render(() => useAuth(manager as unknown as UserManager));
      if (state.status !== "signed-in") throw new Error("expected signed-in");
      return state;
    };
    render(() => useAuth(manager as unknown as UserManager));
    await settle();
    const first = signedIn();
    expect(signedIn().accessToken).toBe(first.accessToken);
    const heard = vi.fn();
    const stop = first.onRenewed(heard);
    manager.renew("new");
    const second = signedIn();
    expect(second.user).not.toBe(first.user);
    expect(second.accessToken).toBe(first.accessToken);
    expect(second.expire).toBe(first.expire);
    expect(second.onRenewed).toBe(first.onRenewed);
    expect(await first.accessToken()).toBe("new");
    expect(heard).toHaveBeenCalledTimes(1);
    stop();
    manager.renew("newer");
    expect(heard).toHaveBeenCalledTimes(1);
  });

  it("AC-1: the board keeps its auth object and key across a renewal", async () => {
    const shell = App() as unknown as NonNullable<Element>;
    const page = shell.type as (props: unknown) => unknown;
    render(() => page(shell.props));
    await settle();
    const [before] = find(render(() => page(shell.props)), "BoardPage");
    managers.at(-1)!.renew("new");
    const [after] = find(render(() => page(shell.props)), "BoardPage");
    expect(before?.auth).toBeDefined();
    expect(after?.auth).toBe(before?.auth);
    expect(await (after?.auth as { token: () => Promise<string> }).token()).toBe("new");
    expect((after?.auth as { onRenewed?: unknown }).onRenewed).toBeTypeOf("function");
  });
});

describe("req-001-session-continuity: the token panel shows the newest list", () => {
  const record = (id: string): AgentTokenRecord => ({ id, name: id, boards: ["b"], access: "read", createdAt: "", expiresAt: "2999-01-01T00:00:00Z", revokedAt: null });
  const accessToken = () => Promise.resolve("t");
  const panel = () => render(() => TokenPanel({ accessToken, boardName: "board:b" }));
  const rows = () => find(panel(), "li").length;

  /** Opens the panel, then issues a token, so two list requests are open. */
  async function twoLists() {
    const [form] = find(panel(), "form");
    (form?.onSubmit as (event: unknown) => void)({ preventDefault: () => {} });
    await settle();
    expect(lists).toHaveLength(2);
  }

  it("AC-1: a parent render asks for no new list", () => {
    panel();
    panel();
    expect(lists).toHaveLength(1);
  });

  it("AC-1: a slow older list never replaces a newer one", async () => {
    await twoLists();
    lists[1]!.resolve([record("a"), record("new")]);
    await settle();
    lists[0]!.resolve([record("a")]);
    await settle();
    expect(rows()).toBe(2);
  });

  it("AC-1: a slow older failure shows no error over a newer list", async () => {
    await twoLists();
    lists[1]!.resolve([record("a")]);
    await settle();
    lists[0]!.reject(new Error("slow"));
    await settle();
    expect(find(panel(), "p").filter((props) => props.role === "alert")).toHaveLength(0);
  });
});
