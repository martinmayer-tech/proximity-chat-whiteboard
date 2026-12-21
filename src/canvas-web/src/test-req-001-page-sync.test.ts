import { describe, expect, it, vi } from "vitest";
import { createNote, listNotes, type Note } from "board-model";
import * as Y from "yjs";

type Options = {
  url: string;
  name: string;
  document: Y.Doc;
  token?: () => Promise<string>;
  onClose: (data: { event: { reason: string } }) => void;
  onAuthenticationFailed: (data: { reason: string }) => void;
};
type Handler = () => void;

// A stand-in provider records its options, handlers and teardown, so no server is needed.
class FakeProvider {
  static last?: FakeProvider;
  isSynced = true;
  unsyncedChanges = 0;
  awareness = { name: "awareness" };
  destroyed = 0;
  handlers = new Map<string, Set<Handler>>();
  configuration = { websocketProvider: { status: "connecting" } };
  constructor(public options: Options) {
    FakeProvider.last = this;
  }
  on(event: string, handler: Handler) {
    const set = this.handlers.get(event) ?? new Set<Handler>();
    set.add(handler);
    this.handlers.set(event, set);
  }
  off(event: string, handler: Handler) {
    this.handlers.get(event)?.delete(handler);
  }
  emit(event: string) {
    for (const handler of this.handlers.get(event) ?? []) handler();
  }
  destroy() {
    this.destroyed += 1;
  }
}
const store = { cleared: 0, destroyed: 0, names: [] as string[] };
const stops = { count: 0 };

vi.mock("@hocuspocus/provider", () => ({ WebSocketStatus: { Connected: "connected" }, HocuspocusProvider: FakeProvider }));
vi.mock("y-indexeddb", () => ({
  IndexeddbPersistence: class {
    constructor(name: string) {
      store.names.push(name);
    }
    destroy = () => {
      store.destroyed += 1;
      return Promise.resolve(undefined);
    };
    clearData = () => {
      store.cleared += 1;
      return Promise.resolve(undefined);
    };
  },
}));
vi.mock("./presence-return.ts", () => ({
  restorePresenceOnReturn: () => () => {
    stops.count += 1;
  },
}));
// The hook calls subscribe and reads the snapshot, as React would on mount.
vi.mock("react", () => ({
  useSyncExternalStore: (subscribe: (onChange: () => void) => () => void, snapshot: () => unknown) => {
    const unsubscribe = subscribe(() => {});
    const value = snapshot();
    unsubscribe();
    return value;
  },
}));
vi.stubGlobal("window", new EventTarget());
vi.stubGlobal("location", { protocol: "http:", hostname: "127.0.0.1", host: "127.0.0.1" });
const { createSync, useConnectionStatus, useRefusal, pendingNotes, applyPending, closeRecovery } = await import("./sync.ts");
const { BOARD_RESET, TOKEN_EXPIRED } = await import("./notices.ts");

function provider(): FakeProvider {
  if (!FakeProvider.last) throw new Error("no provider");
  return FakeProvider.last;
}

function note(id: string): Note {
  const doc = new Y.Doc();
  createNote(doc, { id, x: 1, y: 2 });
  const [first] = listNotes(doc);
  if (!first) throw new Error("no note");
  return first;
}

describe("req-001-page-tests: sync helpers", () => {
  it("AC-2: a synced copy has no pending notes, an unsynced one has all", () => {
    const doc = new Y.Doc();
    createNote(doc, { id: "a", x: 0, y: 0 });
    expect(pendingNotes(doc, { isSynced: true, unsyncedChanges: 0 })).toEqual([]);
    expect(pendingNotes(doc, { isSynced: true, unsyncedChanges: 2 })).toHaveLength(1);
    expect(pendingNotes(doc, { isSynced: false, unsyncedChanges: 0 })).toHaveLength(1);
  });

  it("AC-2: applyPending writes missing notes back and counts them", () => {
    const doc = new Y.Doc();
    expect(applyPending(doc, [note("n1")])).toBe(1);
    expect(listNotes(doc).map((n) => n.id)).toEqual(["n1"]);
  });

  it("AC-2: closeRecovery maps reasons to actions", () => {
    expect(closeRecovery(BOARD_RESET)).toEqual({ clearOfflineCopy: true, kind: "reset" });
    expect(closeRecovery(TOKEN_EXPIRED)).toEqual({ clearOfflineCopy: false, kind: "renew" });
    expect(closeRecovery("other")).toBeNull();
    expect(closeRecovery(undefined)).toBeNull();
  });
});

describe("req-001-page-tests: createSync", () => {
  it("AC-2: without sign-in it connects anonymously under the board name", () => {
    const sync = createSync("board:anon");
    const options = provider().options;
    expect(options.name).toBe("board:anon");
    expect(options.document).toBe(sync.doc);
    expect(options.token).toBeUndefined();
    expect(sync.userId).toBeUndefined();
    expect(sync.token).toBeUndefined();
    expect(sync.reapplied()).toBe(0);
  });

  it("AC-2: with sign-in it passes the token and names the account", async () => {
    const token = () => Promise.resolve("t");
    const sync = createSync("board:auth", { token, subject: "sub", onRefused: () => {} });
    expect(provider().options.token).toBe(token);
    expect(sync.userId).toBe("sub");
    expect(await sync.token?.()).toBe("t");
    expect(store.names.at(-1)).toContain("sub");
  });

  it("AC-2: pending notes are reapplied once on the first sync", () => {
    const sync = createSync("board:pend", undefined, { pending: [note("p1")] });
    const listener = vi.fn();
    const remove = sync.subscribeReapplied(listener);
    expect(sync.reapplied()).toBeNull();
    provider().emit("synced");
    provider().emit("synced");
    expect(sync.reapplied()).toBe(1);
    expect(listener).toHaveBeenCalledTimes(1);
    remove();
    expect(listNotes(sync.doc)).toHaveLength(1);
  });

  it("AC-2: an unauthorised refusal records the reason and signs out", () => {
    const onRefused = vi.fn();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const sync = createSync("board:ref", { token: () => Promise.resolve("t"), subject: "s", onRefused });
    provider().options.onAuthenticationFailed({ reason: "unauthorised" });
    expect(onRefused).toHaveBeenCalledTimes(1);
    expect(useRefusal(sync.refusal)).toBe("unauthorised");
  });

  it("AC-2: other refusals keep the person signed in", () => {
    const onRefused = vi.fn();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const sync = createSync("board:ref2", { token: () => Promise.resolve("t"), subject: "s", onRefused });
    expect(useRefusal(sync.refusal)).toBeNull();
    provider().options.onAuthenticationFailed({ reason: "forbidden" });
    expect(onRefused).not.toHaveBeenCalled();
    expect(useRefusal(sync.refusal)).toBe("forbidden");
  });

  it("AC-2: a board reset refusal retries once later with the pending notes", async () => {
    vi.useFakeTimers();
    store.cleared = 0;
    const onReset = vi.fn();
    const pending = [note("r1")];
    createSync("board:reset", undefined, { pending, onReset });
    provider().options.onAuthenticationFailed({ reason: BOARD_RESET });
    provider().options.onAuthenticationFailed({ reason: BOARD_RESET });
    expect(onReset).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1000);
    vi.useRealTimers();
    expect(store.cleared).toBe(1);
    expect(onReset).toHaveBeenCalledWith(pending);
  });

  it("AC-2: a board reset refusal without pending notes sends the board's own", async () => {
    vi.useFakeTimers();
    const onReset = vi.fn();
    const sync = createSync("board:reset2", undefined, { onReset });
    createNote(sync.doc, { id: "own", x: 0, y: 0 });
    provider().options.onAuthenticationFailed({ reason: BOARD_RESET });
    await vi.advanceTimersByTimeAsync(1000);
    vi.useRealTimers();
    expect(onReset.mock.calls[0]?.[0]).toHaveLength(1);
  });

  it("AC-2: a plain close changes nothing", () => {
    const onRenew = vi.fn();
    const onReset = vi.fn();
    createSync("board:close", undefined, { onRenew, onReset });
    provider().options.onClose({ event: { reason: "bye" } });
    expect(onRenew).not.toHaveBeenCalled();
    expect(onReset).not.toHaveBeenCalled();
  });

  it("AC-2: destroy runs every flush, survives a failing one, and tears down", () => {
    store.destroyed = 0;
    stops.count = 0;
    const sync = createSync("board:end");
    const order: string[] = [];
    sync.beforeDestroy(() => {
      order.push("a");
      throw new Error("flush failed");
    });
    sync.beforeDestroy(() => order.push("b"));
    const removed = vi.fn();
    sync.beforeDestroy(removed)();
    sync.destroy();
    expect(order).toEqual(["a", "b"]);
    expect(removed).not.toHaveBeenCalled();
    expect(provider().destroyed).toBe(1);
    expect(store.destroyed).toBe(1);
    expect(stops.count).toBe(1);
  });

  it("AC-2: the connection status hook reads the socket and unsubscribes", () => {
    const sync = createSync("board:status");
    const fake = provider();
    expect(useConnectionStatus(sync.provider)).toBe("connecting");
    expect(fake.handlers.get("status")?.size).toBe(0);
  });
});
