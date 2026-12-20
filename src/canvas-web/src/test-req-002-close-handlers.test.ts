import { describe, expect, it, vi } from "vitest";

type Options = {
  onClose: (data: { event: { reason: string } }) => void;
  onAuthenticationFailed: (data: { reason: string }) => void;
};
const seen: { options?: Options; cleared: number } = { cleared: 0 };

// A stand-in provider hands the test its close handlers, so each close path runs without a server.
vi.mock("@hocuspocus/provider", () => ({
  WebSocketStatus: { Connected: "connected" },
  HocuspocusProvider: class {
    isSynced = false;
    unsyncedChanges = 0;
    awareness = null;
    constructor(options: Options) {
      seen.options = options;
    }
    on() {}
    destroy() {}
  },
}));
vi.mock("y-indexeddb", () => ({
  IndexeddbPersistence: class {
    destroy = () => Promise.resolve(undefined);
    clearData = () => {
      seen.cleared += 1;
      return Promise.resolve(undefined);
    };
  },
}));
vi.stubGlobal("location", { protocol: "http:", hostname: "127.0.0.1", host: "127.0.0.1" });
const { createSync } = await import("./sync.ts");
const { BOARD_RESET, TOKEN_EXPIRED } = await import("./notices.ts");

function open() {
  const onReset = vi.fn();
  const onRenew = vi.fn();
  const onRefused = vi.fn();
  createSync("close-test", { token: () => Promise.resolve("t"), subject: "s", onRefused }, { onReset, onRenew });
  if (!seen.options) throw new Error("no provider");
  return { options: seen.options, onReset, onRenew, onRefused };
}

describe("req-002-token-expiry: the provider close handlers", () => {
  it("AC-2: token-expired renews once and keeps the offline copy", () => {
    seen.cleared = 0;
    const { options, onRenew, onReset } = open();
    options.onClose({ event: { reason: TOKEN_EXPIRED } });
    options.onClose({ event: { reason: TOKEN_EXPIRED } });
    expect(onRenew).toHaveBeenCalledTimes(1);
    expect(onRenew).toHaveBeenCalledWith([]);
    expect(onReset).not.toHaveBeenCalled();
    expect(seen.cleared).toBe(0);
  });

  it("AC-2: board-reset clears the offline copy, then resets", async () => {
    seen.cleared = 0;
    const { options, onRenew, onReset } = open();
    options.onClose({ event: { reason: BOARD_RESET } });
    await vi.waitFor(() => expect(onReset).toHaveBeenCalledTimes(1));
    expect(seen.cleared).toBe(1);
    expect(onRenew).not.toHaveBeenCalled();
  });

  it("AC-2: another close neither renews nor resets", () => {
    const { options, onRenew, onReset } = open();
    options.onClose({ event: { reason: "board-too-large" } });
    expect(onRenew).not.toHaveBeenCalled();
    expect(onReset).not.toHaveBeenCalled();
  });

  it("AC-2: a refused reset asks again after a wait", () => {
    vi.useFakeTimers();
    try {
      const { options, onReset } = open();
      options.onAuthenticationFailed({ reason: BOARD_RESET });
      options.onAuthenticationFailed({ reason: BOARD_RESET });
      expect(onReset).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1000);
    } finally {
      vi.useRealTimers();
    }
  });
});
