import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import { createNote, listNotes, moveNote, deleteNote } from "../src/notes.ts";
import type { Note } from "../src/notes.ts";
import {
  META_ROOT,
  RETIRED_KEY,
  holdsRetired,
  historyRatio,
  rebuildBoard,
  reapplyNotes,
  retiredClocks,
} from "../src/history.ts";

/** A board with three notes and heavy overwrite history on their positions. */
function heavyBoard(): Y.Doc {
  const doc = new Y.Doc();
  const ids = [
    createNote(doc, { x: 0, y: 0, text: "one", colour: "#112233" }),
    createNote(doc, { x: 220, y: 0, text: "two", colour: "#445566" }),
    createNote(doc, { x: 440, y: 0, text: "three", colour: "#778899" }),
  ];
  for (let step = 0; step < 3000; step++) {
    moveNote(doc, ids[step % ids.length] as string, step, step * 2);
  }
  return doc;
}

describe("req-001-history-reset: board rebuild drops retired history", () => {
  it("AC-1: rebuildBoard keeps every note with its fields", () => {
    const source = heavyBoard();

    const rebuilt = rebuildBoard(source);

    expect(listNotes(rebuilt)).toEqual(listNotes(source));
  });

  it("AC-2: the rebuilt board encodes to under a quarter of the source bytes", () => {
    const source = heavyBoard();

    const sourceBytes = Y.encodeStateAsUpdate(source).length;
    const rebuiltBytes = Y.encodeStateAsUpdate(rebuildBoard(source)).length;

    expect(rebuiltBytes * 4).toBeLessThan(sourceBytes);
  });

  it("AC-3: the rebuilt board stores the retired clocks as bytes under the meta root", () => {
    const rebuilt = rebuildBoard(heavyBoard());

    expect(rebuilt.getMap(META_ROOT).get(RETIRED_KEY)).toBeInstanceOf(Uint8Array);
  });

  it("AC-4: retiredClocks is empty for a board with no meta", () => {
    const doc = new Y.Doc();
    createNote(doc, { x: 0, y: 0 });

    expect(retiredClocks(doc)).toEqual(new Map());
  });

  it("AC-5: retiredClocks of a rebuilt board covers every clock of the source", () => {
    const source = heavyBoard();

    const retired = retiredClocks(rebuildBoard(source));
    const sourceVector = Y.decodeStateVector(Y.encodeStateVector(source));

    for (const [client, clock] of sourceVector) {
      expect(retired.get(client) ?? -1).toBeGreaterThanOrEqual(clock);
    }
  });

  it("AC-6: rebuilding twice keeps the retired clocks of the first source", () => {
    const first = heavyBoard();
    const firstVector = Y.decodeStateVector(Y.encodeStateVector(first));

    const twice = rebuildBoard(rebuildBoard(first));
    const retired = retiredClocks(twice);

    for (const [client, clock] of firstVector) {
      expect(retired.get(client) ?? -1).toBeGreaterThanOrEqual(clock);
    }
  });

  it("AC-7: holdsRetired is true for an update of the source board", () => {
    const source = heavyBoard();
    const retired = retiredClocks(rebuildBoard(source));

    expect(holdsRetired(Y.encodeStateAsUpdate(source), retired)).toBe(true);
  });

  it("AC-8: holdsRetired is false for an update from a fresh client", () => {
    const source = heavyBoard();
    const retired = retiredClocks(rebuildBoard(source));

    const fresh = new Y.Doc();
    createNote(fresh, { x: 5, y: 5, text: "new" });

    expect(holdsRetired(Y.encodeStateAsUpdate(fresh), retired)).toBe(false);
  });

  it("AC-9: holdsRetired is true for a delete-only update of an old note", () => {
    const source = heavyBoard();
    const retired = retiredClocks(rebuildBoard(source));
    const [target] = listNotes(source);
    const copy = new Y.Doc();
    Y.applyUpdate(copy, Y.encodeStateAsUpdate(source));

    const before = Y.encodeStateVector(copy);
    deleteNote(copy, (target as Note).id);
    const update = Y.encodeStateAsUpdate(copy, before);

    expect(holdsRetired(update, retired)).toBe(true);
  });

  it("AC-10: holdsRetired is true for malformed bytes", () => {
    const retired = retiredClocks(rebuildBoard(heavyBoard()));

    expect(holdsRetired(new Uint8Array([255, 1, 2]), retired)).toBe(true);
  });

  it("AC-11: historyRatio is above 4 for a board with heavy history", () => {
    const ratio = historyRatio(heavyBoard());

    expect(ratio.ratio).toBeGreaterThan(4);
    expect(ratio.ratio).toBe(ratio.stored / ratio.rebuilt);
  });

  it("AC-12: historyRatio is below 2 for a fresh board with three notes", () => {
    const doc = new Y.Doc();
    createNote(doc, { x: 0, y: 0, text: "a" });
    createNote(doc, { x: 220, y: 0, text: "b" });
    createNote(doc, { x: 440, y: 0, text: "c" });

    expect(historyRatio(doc).ratio).toBeLessThan(2);
  });

  it("AC-13: reapplyNotes writes only the missing or changed notes and keeps the rest", () => {
    const target = new Y.Doc();
    createNote(target, { id: "note-a", x: 0, y: 0, text: "alpha", colour: "#112233" });
    createNote(target, { id: "note-b", x: 220, y: 0, text: "beta", colour: "#445566" });
    const originalB = listNotes(target).find((note) => note.id === "note-b");

    const local: Note[] = [
      { id: "note-a", x: 90, y: 40, w: 200, h: 120, text: "alpha", colour: "#112233" },
      { id: "note-b", x: 220, y: 0, w: 200, h: 120, text: "beta", colour: "#445566" },
      { id: "note-c", x: 600, y: 300, w: 200, h: 120, text: "gamma", colour: "#778899" },
    ];

    expect(reapplyNotes(target, local)).toBe(2);

    const after = listNotes(target);
    expect(after.find((note) => note.id === "note-a")).toEqual(local[0]);
    expect(after.find((note) => note.id === "note-c")).toEqual(local[2]);
    expect(after.find((note) => note.id === "note-b")).toEqual(originalB);
  });
});
