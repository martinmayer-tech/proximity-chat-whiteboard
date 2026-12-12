import { WebSocketStatus } from "@hocuspocus/provider";
import { afterEach, describe, expect, it, vi } from "vitest";
import { connectionNotice, createRefusal, startWithin } from "./notices.ts";

const ORIGIN = "http://localhost:5173";

describe("req-001-notice-rules: refusal store, banner text, and start limit", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("AC-1: maps each known reason to its sentence and an unknown one to the general sentence", () => {
    const text = (reason: string) => connectionNotice(WebSocketStatus.Connected, reason, ORIGIN);

    expect(text("origin-not-allowed")).toEqual({
      kind: "refused",
      text: "The sync server does not accept pages from http://localhost:5173. Changes stay on this device only.",
    });
    expect(text("invalid-board-name")?.text).toBe("The sync server does not accept this board name. Changes stay on this device only.");
    expect(text("unauthorised")?.text).toBe("The sync server did not accept your sign-in. Changes stay on this device only.");
    expect(text("board-too-large")?.text).toBe("This board is full, so the server stopped saving changes. Delete notes, then reload the page.");
    const unknown = text("<b>server text</b>");
    expect(unknown).toEqual({ kind: "refused", text: "The sync server refused this board. Changes stay on this device only." });
  });

  it("AC-2: shows the offline text while the socket is down and nothing once connected", () => {
    expect(connectionNotice(WebSocketStatus.Disconnected, null, ORIGIN)).toEqual({ kind: "offline", text: "Disconnected, retrying" });
    expect(connectionNotice(WebSocketStatus.Connecting, null, ORIGIN)?.kind).toBe("offline");
    expect(connectionNotice(WebSocketStatus.Connected, null, ORIGIN)).toBeNull();
    // A refusal wins over a down socket.
    expect(connectionNotice(WebSocketStatus.Disconnected, "unauthorised", ORIGIN)?.kind).toBe("refused");
  });

  it("AC-3: keeps the first refusal, ignores ordinary closes, and tells subscribers once", () => {
    const refusal = createRefusal();
    const heard = vi.fn();
    refusal.subscribe(heard);

    refusal.onClose({ event: { reason: "going-away" } });
    expect(refusal.reason()).toBeNull();

    refusal.onAuthenticationFailed({ reason: "origin-not-allowed" });
    refusal.onClose({ event: { reason: "board-too-large" } });

    expect(refusal.reason()).toBe("origin-not-allowed");
    expect(heard).toHaveBeenCalledTimes(1);
  });

  it("records a board-too-large close as a refusal", () => {
    const refusal = createRefusal();
    refusal.onClose({ event: { reason: "board-too-large" } });
    expect(refusal.reason()).toBe("board-too-large");
  });

  it("calls onLate once when the start passes the limit, and still resolves late", async () => {
    vi.useFakeTimers();
    let finish: (value: string) => void = () => {};
    const slow = new Promise<string>((resolve) => (finish = resolve));
    const onLate = vi.fn();

    const started = startWithin(slow, 10_000, onLate);
    await vi.advanceTimersByTimeAsync(9_999);
    expect(onLate).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(onLate).toHaveBeenCalledTimes(1);

    finish("board");
    await expect(started).resolves.toBe("board");
    expect(onLate).toHaveBeenCalledTimes(1);
  });

  it("does not call onLate when the start ends in time", async () => {
    vi.useFakeTimers();
    const onLate = vi.fn();
    await expect(startWithin(Promise.resolve(1), 10_000, onLate)).resolves.toBe(1);
    await vi.advanceTimersByTimeAsync(20_000);
    expect(onLate).not.toHaveBeenCalled();
  });
});
