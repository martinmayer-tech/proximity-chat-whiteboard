import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import { createNote, historyRatio, listNotes, rebuildBoard, reapplyNotes } from "../src/index.ts";
import type { Note } from "../src/index.ts";

function rawNote(doc: Y.Doc, id: string): Y.Map<unknown> {
  return doc.getMap("notes").get(id) as Y.Map<unknown>;
}

function rawText(doc: Y.Doc, id: string): Y.Text {
  return rawNote(doc, id).get("text") as Y.Text;
}

/** A board with notes a, b, and c. The tests spoil b. */
function board(): Y.Doc {
  const doc = new Y.Doc();
  for (const id of ["a", "b", "c"]) createNote(doc, { id, x: 1, y: 2, text: `text ${id}` });
  return doc;
}

describe("req-005-hostile-notes: a rebuild copies only known note fields", () => {
  it("AC-1: a nested type in an unknown field neither throws nor survives", () => {
    const doc = board();
    rawNote(doc, "b").set("extra", new Y.Map());
    const next = rebuildBoard(doc);
    expect(listNotes(next)).toEqual(listNotes(doc));
    expect([...rawNote(next, "b").keys()].sort()).toEqual(["colour", "h", "text", "w", "x", "y"]);
    expect(historyRatio(doc).rebuilt).toBeGreaterThan(0);
  });

  it("AC-1: an unknown primitive field does not survive", () => {
    const doc = board();
    rawNote(doc, "b").set("extra", "junk");
    expect(rawNote(rebuildBoard(doc), "b").has("extra")).toBe(false);
  });

  it("AC-1: an embedded nested type leaves the text and drops the embed", () => {
    const doc = board();
    rawText(doc, "b").insertEmbed(2, new Y.Map());
    const next = rebuildBoard(doc);
    expect(listNotes(next)).toEqual(listNotes(doc));
    expect(rawText(next, "b").toDelta()).toEqual([{ insert: "text b" }]);
  });

  it("AC-1: a rebuild keeps primitive format marks and drops the rest", () => {
    const doc = board();
    rawText(doc, "b").format(0, 4, { bold: true, link: { deep: 1 } });
    rawText(doc, "b").format(5, 1, { link: { deep: 1 } });
    expect(rawText(rebuildBoard(doc), "b").toDelta()).toEqual([
      { insert: "text", attributes: { bold: true } },
      { insert: " b" },
    ]);
  });

  it("AC-1: a rebuild keeps text that merged past the limit", () => {
    const doc = board();
    rawText(doc, "b").insert(0, "z".repeat(2500));
    expect(rawText(rebuildBoard(doc), "b").toJSON()).toBe(rawText(doc, "b").toJSON());
  });

  const spoilers: [string, (note: Y.Map<unknown>) => void][] = [
    ["a bad size", (note) => note.set("w", 1)],
    ["a nested type as x", (note) => note.set("x", new Y.Map())],
    ["a nested type as text", (note) => note.set("text", new Y.Map())],
    ["no text", (note) => note.delete("text")],
  ];
  for (const [name, spoil] of spoilers) {
    it(`AC-1: a rebuild drops a note with ${name}, which no client renders`, () => {
      const doc = board();
      spoil(rawNote(doc, "b"));
      const next = rebuildBoard(doc);
      expect([...next.getMap("notes").keys()].sort()).toEqual(["a", "c"]);
      expect(listNotes(next)).toEqual(listNotes(doc));
    });
  }
});

describe("req-005-hostile-notes: a reapply repairs or skips a bad note", () => {
  const spoilers: [string, (root: Y.Map<unknown>) => void][] = [
    ["a bad size", (root) => (root.get("b") as Y.Map<unknown>).set("w", 1)],
    ["a nested type as x", (root) => (root.get("b") as Y.Map<unknown>).set("x", new Y.Map())],
    ["no text", (root) => (root.get("b") as Y.Map<unknown>).delete("text")],
    ["a primitive as its entry", (root) => root.set("b", 5)],
    ["an array as its entry", (root) => root.set("b", new Y.Array())],
  ];
  for (const [name, spoil] of spoilers) {
    it(`AC-1: a reapply repairs a board note with ${name}, then writes the rest`, () => {
      const doc = board();
      const pending = listNotes(doc);
      spoil(doc.getMap("notes"));
      doc.getMap("notes").delete("c");
      expect(reapplyNotes(doc, pending)).toBe(2);
      expect(listNotes(doc)).toEqual(pending);
      expect(reapplyNotes(doc, pending)).toBe(0);
    });
  }

  it("AC-1: a repair writes only the bad field and keeps the text object", () => {
    const doc = board();
    const pending = listNotes(doc);
    const note = rawNote(doc, "b");
    const text = note.get("text");
    note.set("w", 1);
    const keys: string[] = [];
    note.observe((event) => keys.push(...event.keysChanged));
    expect(reapplyNotes(doc, pending)).toBe(1);
    expect(keys).toEqual(["w"]);
    expect(note.get("text")).toBe(text);
  });

  const badValues: [string, Partial<Record<keyof Note, unknown>>][] = [
    ["size", { w: 1 }],
    ["position", { x: Number.NaN }],
    ["colour", { colour: "red" }],
    ["text length", { x: 9, text: "z".repeat(2001) }],
    ["text type", { x: 9, text: undefined }],
  ];
  for (const [name, patch] of badValues) {
    it(`AC-1: a pending note with a bad ${name} writes nothing over a good note, and the rest land`, () => {
      const doc = board();
      const before = listNotes(doc);
      const bad = { ...before[1], ...patch } as Note;
      const last = { ...before[2]!, x: 50 };
      expect(reapplyNotes(doc, [bad, last])).toBe(1);
      expect(listNotes(doc)).toEqual([before[0], before[1], last]);
    });
  }

  it("AC-1: a new pending note with a bad size or id is skipped, and the rest land", () => {
    const [good] = listNotes(board());
    const doc = new Y.Doc();
    expect(reapplyNotes(doc, [{ ...good!, id: "n", h: 1 }, { ...good!, id: "no spaces" }, good!])).toBe(1);
    expect(listNotes(doc)).toEqual([good]);
    expect([...doc.getMap("notes").keys()]).toEqual(["a"]);
  });

  it("AC-1: a repeated pending note counts once", () => {
    const [good] = listNotes(board());
    const doc = new Y.Doc();
    expect(reapplyNotes(doc, [good!, good!])).toBe(1);
  });

  it("AC-1: a lone surrogate that already reads as U+FFFD does not count as a change", () => {
    const doc = new Y.Doc();
    createNote(doc, { id: "a", x: 1, y: 2, text: "\ud800" });
    expect(reapplyNotes(doc, [{ ...listNotes(doc)[0]!, text: "\ud800" }])).toBe(0);
  });
});
