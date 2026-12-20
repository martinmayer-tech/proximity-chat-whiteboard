import { describe, expect, it, vi } from "vitest";

// The offline copy needs IndexedDB, which the unit run lacks, so a stand-in keeps the sync testable.
vi.mock("y-indexeddb", () => ({ IndexeddbPersistence: class { destroy = () => Promise.resolve(undefined); } }));
vi.stubGlobal("location", { protocol: "http:", hostname: "127.0.0.1", host: "127.0.0.1" });
const { BOARD_RESET, TOKEN_EXPIRED, createRefusal } = await import("./notices.ts");
const { closeRecovery } = await import("./sync.ts");

describe("req-002-token-expiry: the page reconnects when its token expires", () => {
  it("AC-2: token-expired rebuilds the provider and keeps the offline copy", () => {
    expect(TOKEN_EXPIRED).toBe("token-expired");
    expect(closeRecovery(TOKEN_EXPIRED)).toEqual({ clearOfflineCopy: false, kind: "renew" });
  });

  it("AC-2: board-reset still clears the offline copy, and other closes do nothing", () => {
    expect(closeRecovery(BOARD_RESET)).toEqual({ clearOfflineCopy: true, kind: "reset" });
    expect(closeRecovery("board-too-large")).toBeNull();
    expect(closeRecovery("")).toBeNull();
  });

  it("AC-2: token-expired is not a refusal", () => {
    const refusal = createRefusal();
    refusal.onClose({ event: { reason: TOKEN_EXPIRED } });
    expect(refusal.reason()).toBeNull();
  });
});
