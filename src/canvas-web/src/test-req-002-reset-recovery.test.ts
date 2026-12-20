import { describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import { createNote, listNotes } from "board-model";

// The offline copy needs IndexedDB, which the unit run lacks, so a stand-in keeps the sync testable.
vi.mock("y-indexeddb", () => ({ IndexeddbPersistence: class { destroy = () => Promise.resolve(undefined); } }));

// The sync URL falls back to the page host, which the unit run also lacks.
vi.stubGlobal("location", { protocol: "http:", hostname: "127.0.0.1", host: "127.0.0.1" });
const { BOARD_RESET, createRefusal, resetNoticeText } = await import("./notices.ts");
const { applyPending, pendingNotes } = await import("./sync.ts");

describe("req-002-stale-client-recovery: a reset closes the board without a refusal and reapplies local notes", () => {
  it("AC-2: the board-reset close reason is not recorded as a refusal", () => {
    expect(BOARD_RESET).toBe("board-reset");
    const refusal = createRefusal();
    refusal.onClose({ event: { reason: "board-reset" } });
    expect(refusal.reason()).toBeNull();
  });

  it("AC-2: the reset notice reports how many notes were reapplied", () => {
    expect(resetNoticeText(0)).toBe("The board history was reset.");
    expect(resetNoticeText(1)).toBe("The board history was reset. 1 note from this browser was reapplied.");
    expect(resetNoticeText(3)).toBe("The board history was reset. 3 notes from this browser were reapplied.");
  });

  it("AC-2: a synced client with no unsynced changes has no pending notes", () => {
    const doc = new Y.Doc();
    createNote(doc, { id: "a", x: 0, y: 0 });
    createNote(doc, { id: "b", x: 10, y: 10 });
    expect(pendingNotes(doc, { isSynced: true, unsyncedChanges: 0 })).toEqual([]);
  });

  it("AC-2: a client with unsynced changes keeps its notes as pending", () => {
    const doc = new Y.Doc();
    createNote(doc, { id: "a", x: 0, y: 0 });
    createNote(doc, { id: "b", x: 10, y: 10 });
    expect(pendingNotes(doc, { isSynced: true, unsyncedChanges: 2 })).toEqual(listNotes(doc));
  });

  it("AC-2: a client that is not synced keeps its notes as pending", () => {
    const doc = new Y.Doc();
    createNote(doc, { id: "a", x: 0, y: 0 });
    createNote(doc, { id: "b", x: 10, y: 10 });
    expect(pendingNotes(doc, { isSynced: false, unsyncedChanges: 0 })).toEqual(listNotes(doc));
  });

  it("AC-2: applying pending notes reapplies a changed note and a missing note", () => {
    const target = new Y.Doc();
    createNote(target, { id: "a", x: 0, y: 0 });

    const stale = new Y.Doc();
    createNote(stale, { id: "a", x: 50, y: 0 });
    createNote(stale, { id: "b", x: 10, y: 10 });

    expect(applyPending(target, listNotes(stale))).toBe(2);
    const notes = listNotes(target);
    expect(notes.find((note) => note.id === "a")?.x).toBe(50);
    expect(notes.some((note) => note.id === "b")).toBe(true);
  });
});
