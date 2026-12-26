import { beforeEach, describe, expect, it, vi } from "vitest";
import { createNote } from "board-model";
import type * as Y from "yjs";

interface Options {
  document: Y.Doc;
  token?: () => Promise<string>;
  onClose: (data: { event: { reason: string } }) => void;
  onAuthenticationFailed: (data: { reason: string }) => void;
}

/** A provider that reads its token callback on each send, as Hocuspocus does. */
class FakeProvider {
  static all: FakeProvider[] = [];
  isSynced = true;
  isAuthenticated = true;
  unsyncedChanges = 0;
  awareness = null;
  sent: string[] = [];
  private readonly handlers = new Map<string, Array<() => void>>();
  constructor(readonly options: Options) {
    FakeProvider.all.push(this);
  }
  on(event: string, handler: () => void) {
    this.handlers.set(event, [...(this.handlers.get(event) ?? []), handler]);
  }
  off() {}
  authenticated() {
    this.isAuthenticated = true;
    for (const handler of this.handlers.get("authenticated") ?? []) handler();
  }
  async sendToken() {
    this.sent.push((await this.options.token?.()) ?? "");
  }
  destroy() {
    this.isAuthenticated = false;
  }
}
const store = { cleared: 0 };

vi.mock("@hocuspocus/provider", () => ({ WebSocketStatus: { Connected: "connected" }, HocuspocusProvider: FakeProvider }));
vi.mock("y-indexeddb", () => ({
  IndexeddbPersistence: class {
    destroy = () => Promise.resolve(undefined);
    clearData = () => {
      store.cleared += 1;
      return Promise.resolve(undefined);
    };
  },
}));
vi.stubGlobal("location", { protocol: "http:", hostname: "127.0.0.1", host: "127.0.0.1" });
const { createSync } = await import("./sync.ts");
const { BOARD_RESET, TOKEN_EXPIRED } = await import("./notices.ts");

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

/** A signed-in session whose current token a test swaps, as silent renewal does. */
function session(first: string) {
  const listeners = new Set<() => void>();
  const current = { token: first };
  return {
    current,
    listeners,
    renew: (token: string) => {
      current.token = token;
      for (const listener of [...listeners]) listener();
    },
    auth: {
      token: () => Promise.resolve(current.token),
      onRefused: vi.fn(),
      subject: "sub",
      onRenewed: (listener: () => void) => {
        listeners.add(listener);
        return () => void listeners.delete(listener);
      },
    },
  };
}

beforeEach(() => {
  FakeProvider.all = [];
  store.cleared = 0;
});

describe("req-001-session-continuity: the open socket takes each renewed token", () => {
  it("AC-1: a renewal sends the new token over the same provider", async () => {
    const { auth, renew } = session("old");
    const onRenew = vi.fn();
    const onReset = vi.fn();
    const sync = createSync("board:r1", auth, { onRenew, onReset });
    renew("new");
    await settle();
    renew("newer");
    await settle();
    expect(FakeProvider.all).toHaveLength(1);
    expect(FakeProvider.all[0]!.sent).toEqual(["new", "newer"]);
    expect(onRenew).not.toHaveBeenCalled();
    expect(onReset).not.toHaveBeenCalled();
    sync.destroy();
  });

  it("AC-1: a renewal during the handshake goes out once the server accepts the socket", async () => {
    const { auth, renew } = session("old");
    const sync = createSync("board:r2", auth);
    const provider = FakeProvider.all[0]!;
    provider.isAuthenticated = false;
    renew("new");
    await settle();
    expect(provider.sent).toEqual([]);
    provider.authenticated();
    await settle();
    expect(provider.sent).toEqual(["new"]);
    provider.authenticated();
    await settle();
    expect(provider.sent).toEqual(["new"]);
    sync.destroy();
  });

  it("AC-2: a renewal with no token or a failed read sends nothing", async () => {
    const { auth, renew } = session("old");
    const sync = createSync("board:r3", auth);
    renew("");
    await settle();
    const failing = createSync("board:r3b", { ...auth, token: () => Promise.reject(new Error("storage")) });
    renew("x");
    await settle();
    expect(FakeProvider.all[1]!.sent).toEqual([]);
    expect(FakeProvider.all[0]!.sent).toEqual(["x"]);
    sync.destroy();
    failing.destroy();
  });

  it("AC-1: destroy stops the renewals, also one already under way", async () => {
    const { auth, renew, listeners } = session("old");
    const sync = createSync("board:r4", auth);
    expect(listeners.size).toBe(1);
    renew("late");
    sync.destroy();
    await settle();
    expect(listeners.size).toBe(0);
    expect(FakeProvider.all[0]!.sent).toEqual([]);
  });

  it("AC-1: an expired token still rebuilds as the fallback", () => {
    const { auth } = session("old");
    const onRenew = vi.fn();
    const sync = createSync("board:r5", auth, { onRenew });
    FakeProvider.all[0]!.options.onClose({ event: { reason: TOKEN_EXPIRED } });
    expect(onRenew).toHaveBeenCalledTimes(1);
    sync.destroy();
  });
});

describe("req-001-session-continuity: a destroyed board retries nothing", () => {
  it("AC-1: destroy cancels the reset retry and keeps the offline copy", async () => {
    vi.useFakeTimers();
    try {
      const onReset = vi.fn();
      const sync = createSync("board:r6", undefined, { onReset });
      createNote(sync.doc, { id: "own", x: 0, y: 0 });
      FakeProvider.all[0]!.options.onAuthenticationFailed({ reason: BOARD_RESET });
      sync.destroy();
      await vi.advanceTimersByTimeAsync(5000);
      expect(store.cleared).toBe(0);
      expect(onReset).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });
});
