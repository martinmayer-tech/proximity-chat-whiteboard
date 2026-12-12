import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import { createNote, deleteNote, listNotes, setNoteText } from "../src/index.ts";

/** Sends every update of each document to the other. */
function exchange(a: Y.Doc, b: Y.Doc): void {
  Y.applyUpdate(b, Y.encodeStateAsUpdate(a, Y.encodeStateVector(b)));
  Y.applyUpdate(a, Y.encodeStateAsUpdate(b, Y.encodeStateVector(a)));
}

describe("req-001-delete-note: board-model deletes notes", () => {
  it("AC-1: removes one note and keeps the other", () => {
    const doc = new Y.Doc();
    const gone = createNote(doc, { x: 0, y: 0, text: "gone" });
    const kept = createNote(doc, { x: 300, y: 0, text: "kept" });

    expect(deleteNote(doc, gone)).toBe(true);

    expect(listNotes(doc).map((note) => note.id)).toEqual([kept]);
  });

  it("AC-2: returns false for a missing note and emits no update", () => {
    const doc = new Y.Doc();
    createNote(doc, { x: 0, y: 0 });
    let updates = 0;
    doc.on("update", () => updates++);

    expect(deleteNote(doc, "no-such-note")).toBe(false);
    expect(deleteNote(doc, "not a valid id!")).toBe(false);

    expect(updates).toBe(0);
    expect(listNotes(doc)).toHaveLength(1);
  });

  it("AC-3: a deletion and a concurrent edit converge on the note gone", () => {
    const a = new Y.Doc();
    const b = new Y.Doc();
    const id = createNote(a, { x: 0, y: 0, text: "draft" });
    exchange(a, b);

    deleteNote(a, id);
    setNoteText(b, id, "draft, edited");
    exchange(a, b);

    expect(listNotes(a)).toEqual([]);
    expect(listNotes(b)).toEqual([]);
  });
});
