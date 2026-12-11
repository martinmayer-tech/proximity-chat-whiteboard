// REGRESSION-CANDIDATE: covers the board-model notes schema, typed note functions, and listNotes validation, tagged for human review
import { describe, it, expect } from "vitest";
import * as Y from "yjs";
import {
  BoardModelError,
  createNote,
  listNotes,
  moveNote,
  type Note,
  setNoteText,
} from "../src/index.ts";

describe("req-001-board-schema: board schema and typed note functions", () => {
  // AC-1: Create and list
  it("AC-1: createNote then listNotes returns one note at (10, 20) with text 'hi'", () => {
    const doc = new Y.Doc();

    createNote(doc, { x: 10, y: 20, text: "hi" });

    const notes = listNotes(doc);
    expect(notes).toHaveLength(1);
    expect(notes[0]!.x).toBe(10);
    expect(notes[0]!.y).toBe(20);
    expect(notes[0]!.text).toBe("hi");
  });

  // AC-2: Empty board
  it("AC-2: listNotes on an empty board returns an empty array", () => {
    const doc = new Y.Doc();

    expect(listNotes(doc)).toEqual([]);
  });

  // AC-3: Invalid input
  it("AC-3: moveNote to NaN throws BoardModelError and the note keeps its position", () => {
    const doc = new Y.Doc();
    const id = createNote(doc, { x: 10, y: 20, text: "hi" });

    expect(() => moveNote(doc, id, Number.NaN, 5)).toThrow(BoardModelError);

    const [note] = listNotes(doc) as [Note];
    expect(note.x).toBe(10);
    expect(note.y).toBe(20);
  });

  // AC-3: Invalid input (unknown id)
  it("AC-3: moveNote on an unknown id throws BoardModelError", () => {
    const doc = new Y.Doc();
    createNote(doc, { x: 10, y: 20, text: "hi" });

    expect(() => moveNote(doc, "no-such-id", 1, 2)).toThrow(BoardModelError);
  });

  // Functional rules
  it("stores each note as a Y.Map under the notes root with a Y.Text text field", () => {
    const doc = new Y.Doc();
    const id = createNote(doc, { x: 1, y: 2, text: "hi", colour: "#112233" });

    const notes = doc.getMap("notes");
    const note = notes.get(id);
    expect(note).toBeInstanceOf(Y.Map);
    expect((note as Y.Map<unknown>).get("x")).toBe(1);
    expect((note as Y.Map<unknown>).get("y")).toBe(2);
    expect((note as Y.Map<unknown>).get("w")).toBe(200);
    expect((note as Y.Map<unknown>).get("h")).toBe(120);
    expect((note as Y.Map<unknown>).get("colour")).toBe("#112233");
    expect((note as Y.Map<unknown>).get("text")).toBeInstanceOf(Y.Text);
    expect(((note as Y.Map<unknown>).get("text") as Y.Text).toString()).toBe("hi");
  });

  it("applies default w 200, h 120, and colour #ffe58a when omitted", () => {
    const doc = new Y.Doc();
    createNote(doc, { x: 0, y: 0 });

    const [note] = listNotes(doc) as [Note];
    expect(note.w).toBe(200);
    expect(note.h).toBe(120);
    expect(note.colour).toBe("#ffe58a");
    expect(note.text).toBe("");
  });

  it("returns a generated id matching the key pattern, unique per call", () => {
    const doc = new Y.Doc();
    const first = createNote(doc, { x: 0, y: 0 });
    const second = createNote(doc, { x: 0, y: 0 });

    expect(first).toMatch(/^[A-Za-z0-9_-]{1,64}$/);
    expect(second).toMatch(/^[A-Za-z0-9_-]{1,64}$/);
    expect(first).not.toBe(second);
  });

  it("uses the caller-supplied id when one is given", () => {
    const doc = new Y.Doc();
    const id = createNote(doc, { x: 0, y: 0, id: "note-a" });

    expect(id).toBe("note-a");
    expect(listNotes(doc).map((n) => n.id)).toEqual(["note-a"]);
  });

  it("createNote, moveNote and setNoteText each emit exactly one Yjs update", () => {
    const doc = new Y.Doc();
    let updates = 0;
    doc.on("update", () => {
      updates += 1;
    });

    const id = createNote(doc, { x: 0, y: 0, text: "a" });
    expect(updates).toBe(1);

    moveNote(doc, id, 5, 6);
    expect(updates).toBe(2);

    setNoteText(doc, id, "b");
    expect(updates).toBe(3);
  });

  it("listNotes returns notes sorted by id", () => {
    const doc = new Y.Doc();
    createNote(doc, { x: 0, y: 0, id: "c" });
    createNote(doc, { x: 0, y: 0, id: "a" });
    createNote(doc, { x: 0, y: 0, id: "b" });

    expect(listNotes(doc).map((n) => n.id)).toEqual(["a", "b", "c"]);
  });

  it("listNotes skips a malformed note written directly into the notes map", () => {
    const doc = new Y.Doc();
    createNote(doc, { x: 1, y: 1, id: "good" });

    const bad = new Y.Map<unknown>();
    bad.set("x", "bad");
    bad.set("y", 1);
    bad.set("w", 200);
    bad.set("h", 120);
    bad.set("text", new Y.Text(""));
    bad.set("colour", "#ffe58a");
    doc.getMap("notes").set("bad", bad);

    expect(listNotes(doc).map((n) => n.id)).toEqual(["good"]);
  });

  it("setNoteText replaces the note text", () => {
    const doc = new Y.Doc();
    const id = createNote(doc, { x: 0, y: 0, text: "old" });

    setNoteText(doc, id, "new");

    expect(listNotes(doc)[0]!.text).toBe("new");
  });

  it("createNote rejects non-finite x, y, w, or h with BoardModelError", () => {
    const doc = new Y.Doc();

    expect(() => createNote(doc, { x: Number.NaN, y: 0 })).toThrow(BoardModelError);
    expect(() => createNote(doc, { x: 0, y: Number.POSITIVE_INFINITY })).toThrow(BoardModelError);
    expect(() => createNote(doc, { x: 0, y: 0, w: Number.NaN })).toThrow(BoardModelError);
    expect(() => createNote(doc, { x: 0, y: 0, h: Number.NEGATIVE_INFINITY })).toThrow(BoardModelError);
    expect(listNotes(doc)).toEqual([]);
  });

  it("rejects text over 2000 characters and accepts exactly 2000", () => {
    const doc = new Y.Doc();
    const id = createNote(doc, { x: 0, y: 0 });

    expect(() => createNote(doc, { x: 0, y: 0, text: "a".repeat(2001) })).toThrow(BoardModelError);
    expect(() => setNoteText(doc, id, "a".repeat(2001))).toThrow(BoardModelError);

    expect(() => setNoteText(doc, id, "a".repeat(2000))).not.toThrow();
    expect(listNotes(doc)[0]!.text).toHaveLength(2000);
  });

  it("rejects a colour that does not match ^#[0-9a-f]{6}$", () => {
    const doc = new Y.Doc();

    for (const colour of ["#FFE58A", "#fff", "red", "ffe58a", "#ffe58g"]) {
      expect(() => createNote(doc, { x: 0, y: 0, colour })).toThrow(BoardModelError);
    }
    expect(listNotes(doc)).toEqual([]);
  });

  it("rejects w or h outside 40..2000 and accepts the bounds", () => {
    const doc = new Y.Doc();

    expect(() => createNote(doc, { x: 0, y: 0, w: 39 })).toThrow(BoardModelError);
    expect(() => createNote(doc, { x: 0, y: 0, w: 2001 })).toThrow(BoardModelError);
    expect(() => createNote(doc, { x: 0, y: 0, h: 39 })).toThrow(BoardModelError);
    expect(() => createNote(doc, { x: 0, y: 0, h: 2001 })).toThrow(BoardModelError);

    expect(() => createNote(doc, { x: 0, y: 0, w: 40, h: 40 })).not.toThrow();
    expect(() => createNote(doc, { x: 0, y: 0, w: 2000, h: 2000 })).not.toThrow();
  });

  it("BoardModelError is an Error subclass", () => {
    const err = new BoardModelError("boom");

    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(BoardModelError);
  });

  it("two docs exchanging updates converge on the same listNotes", () => {
    const docA = new Y.Doc();
    const docB = new Y.Doc();

    const idA = createNote(docA, { x: 10, y: 20, text: "from A" });
    const idB = createNote(docB, { x: 30, y: 40, text: "from B" });

    Y.applyUpdate(docB, Y.encodeStateAsUpdate(docA));
    Y.applyUpdate(docA, Y.encodeStateAsUpdate(docB));

    moveNote(docA, idA, 11, 22);
    setNoteText(docB, idB, "B edited");

    Y.applyUpdate(docB, Y.encodeStateAsUpdate(docA));
    Y.applyUpdate(docA, Y.encodeStateAsUpdate(docB));

    expect(listNotes(docA)).toEqual(listNotes(docB));
    expect(listNotes(docA)).toHaveLength(2);
  });

  it("concurrent setNoteText edits on two docs merge both changes", () => {
    const docA = new Y.Doc();
    const docB = new Y.Doc();
    const id = createNote(docA, { x: 0, y: 0, text: "hello" });
    Y.applyUpdate(docB, Y.encodeStateAsUpdate(docA));

    setNoteText(docA, id, "hello world");
    setNoteText(docB, id, "Hello");

    Y.applyUpdate(docB, Y.encodeStateAsUpdate(docA));
    Y.applyUpdate(docA, Y.encodeStateAsUpdate(docB));

    expect(listNotes(docA)[0]!.text).toBe("Hello world");
    expect(listNotes(docB)[0]!.text).toBe("Hello world");
  });

  it("listNotes cuts merged text over 2000 characters and keeps the note", () => {
    const docA = new Y.Doc();
    const docB = new Y.Doc();
    const id = createNote(docA, { x: 0, y: 0, text: "" });
    Y.applyUpdate(docB, Y.encodeStateAsUpdate(docA));

    setNoteText(docA, id, "a".repeat(1500));
    setNoteText(docB, id, "b".repeat(1500));
    Y.applyUpdate(docB, Y.encodeStateAsUpdate(docA));

    const notes = listNotes(docB);
    expect(notes).toHaveLength(1);
    expect(notes[0]!.text).toHaveLength(2000);
  });

  it("createNote rejects an id that already exists and keeps the first note", () => {
    const doc = new Y.Doc();
    createNote(doc, { id: "same", x: 1, y: 2, text: "first" });
    expect(() => createNote(doc, { id: "same", x: 9, y: 9 })).toThrow(BoardModelError);
    expect(listNotes(doc)[0]!.text).toBe("first");
  });
});
