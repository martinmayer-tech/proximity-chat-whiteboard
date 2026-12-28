import { describe, expect, it } from "vitest";
import { restorePresenceOnReturn, type LocalPresence } from "./presence-return.ts";

const pageshow = (persisted: boolean) => Object.assign(new Event("pageshow"), { persisted });

function setUp() {
  const page = new EventTarget();
  let state: Record<string, unknown> | null = { cursor: { x: 0, y: 0 } };
  const awareness: LocalPresence = {
    getLocalState: () => state,
    setLocalState: (next) => {
      state = next;
    },
  };
  return { page, awareness, stop: restorePresenceOnReturn(awareness, page) };
}

// The SDK brings voice back by itself. Its own tests cover that (ADR-0103).
describe("req-004-cache-return: a page back from the cache shows again", () => {
  it("AC-1: the presence returns, with no cursor and no other field", () => {
    const { page, awareness } = setUp();
    awareness.setLocalState(null);
    page.dispatchEvent(pageshow(true));
    expect(awareness.getLocalState()).toEqual({ cursor: null });
  });

  it("AC-3: a normal show, or a presence that is still there, changes nothing", () => {
    const { page, awareness } = setUp();
    const state = awareness.getLocalState();
    page.dispatchEvent(pageshow(false));
    page.dispatchEvent(pageshow(true));
    expect(awareness.getLocalState()).toBe(state);
    awareness.setLocalState(null);
    page.dispatchEvent(pageshow(false));
    expect(awareness.getLocalState()).toBeNull();
  });

  it("AC-3: a closed board stops listening", () => {
    const { page, awareness, stop } = setUp();
    stop();
    awareness.setLocalState(null);
    page.dispatchEvent(pageshow(true));
    expect(awareness.getLocalState()).toBeNull();
  });
});
