import { describe, expect, it, vi } from "vitest";

// The offline copy needs IndexedDB, which the unit run lacks, so a stand-in keeps the sync testable.
vi.mock("y-indexeddb", () => ({ IndexeddbPersistence: class { destroy = () => Promise.resolve(undefined); } }));

// The sync URL falls back to the page host, which the unit run also lacks.
vi.stubGlobal("location", { protocol: "http:", hostname: "127.0.0.1", host: "127.0.0.1" });
const { createSync } = await import("./sync.ts");

describe("req-001-switch-keeps-text: a flush runs before the document closes", () => {
  it("AC-2: a flush runs before the document closes", () => {
    const sync = createSync("flush-test");
    const seen: boolean[] = [];
    sync.beforeDestroy(() => {
      throw new Error("a failing flush");
    });
    sync.beforeDestroy(() => {
      sync.doc.getMap("probe").set("written", true);
      seen.push(sync.doc.isDestroyed);
    });
    let destroyed = false;
    sync.doc.on("destroy", () => (destroyed = true));
    sync.destroy();
    expect(seen).toEqual([false]);
    expect(destroyed).toBe(true);
  });
});
