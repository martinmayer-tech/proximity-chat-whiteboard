import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import {
  BoardModelError,
  beginTextEdit,
  createNote,
  deleteNote,
  listNotes,
  moveNote,
  setNoteText,
} from "../src/index.ts";
import { changedRange } from "../src/notes.ts";

function root(doc: Y.Doc): Y.Map<unknown> {
  return doc.getMap("notes");
}

function noteText(doc: Y.Doc, id: string): Y.Text {
  return (root(doc).get(id) as Y.Map<unknown>).get("text") as Y.Text;
}

function rawNote(fields: Record<string, unknown>): Y.Map<unknown> {
  const note = new Y.Map<unknown>();
  const all: Record<string, unknown> = { x: 1, y: 2, w: 100, h: 100, colour: "#aabbcc", text: new Y.Text("t"), ...fields };
  for (const [key, value] of Object.entries(all)) note.set(key, value);
  return note;
}

describe("req-002-board-model-survivors: notes.ts", () => {
  it("names the error BoardModelError", () => {
    expect(new BoardModelError("m").name).toBe("BoardModelError");
  });

  it("rejects a bad create with a message naming the rule", () => {
    const doc = new Y.Doc();
    expect(() => createNote(doc, { x: Number.NaN, y: 0 })).toThrow("x and y must be finite numbers");
    expect(() => createNote(doc, { x: 0, y: Number.POSITIVE_INFINITY })).toThrow("x and y must be finite numbers");
    expect(() => createNote(doc, { x: 0, y: 0, w: 10 })).toThrow("w and h must be finite numbers from 40 to 2000");
    expect(() => createNote(doc, { x: 0, y: 0, h: "100" as unknown as number })).toThrow(BoardModelError);
    expect(() => createNote(doc, { x: 0, y: 0, text: "a".repeat(2001) })).toThrow("text exceeds 2000 characters");
    expect(() => createNote(doc, { x: 0, y: 0, colour: "red" })).toThrow("colour must match ^#[0-9a-f]{6}$");
    expect(() => createNote(doc, { x: 0, y: 0, colour: "#aabbccd" })).toThrow(BoardModelError);
    expect(() => createNote(doc, { x: 0, y: 0, colour: "x#aabbcc" })).toThrow(BoardModelError);
    expect(() => createNote(doc, { x: 0, y: 0, id: "bad id" })).toThrow("id must be 1 to 64 characters of A-Z a-z 0-9 _ -");
    expect(() => createNote(doc, { x: 0, y: 0, id: "abc!" })).toThrow(BoardModelError);
    expect(() => createNote(doc, { x: 0, y: 0, id: "!abc" })).toThrow(BoardModelError);
    createNote(doc, { x: 0, y: 0, id: "same" });
    expect(() => createNote(doc, { x: 0, y: 0, id: "same" })).toThrow("note already exists: same");
    expect(listNotes(doc).map((note) => note.id)).toEqual(["same"]);
  });

  it("moves a note to the new x and y", () => {
    const doc = new Y.Doc();
    const id = createNote(doc, { x: 0, y: 0 });
    moveNote(doc, id, 5, 7);
    expect(listNotes(doc)[0]).toMatchObject({ x: 5, y: 7 });
    expect(() => moveNote(doc, "gone", 1, 1)).toThrow("note not found: gone");
  });

  it("names the note whose text field is missing", () => {
    const doc = new Y.Doc();
    root(doc).set("n1", rawNote({ text: "plain" }));
    expect(() => setNoteText(doc, "n1", "x")).toThrow("note has no text field: n1");
    expect(() => beginTextEdit(doc, "n1")).toThrow("note has no text field: n1");
  });

  it("writes nothing when setNoteText gets the same text", () => {
    const doc = new Y.Doc();
    const id = createNote(doc, { x: 0, y: 0, text: "same" });
    let writes = 0;
    doc.on("update", () => (writes += 1));
    setNoteText(doc, id, "same");
    expect(writes).toBe(0);
    expect(noteText(doc, id).toJSON()).toBe("same");
  });

  it("finds the changed middle and returns null for equal texts", () => {
    expect(changedRange("ab", "ab")).toBeNull();
    expect(changedRange("ab", "ac")).toEqual({ start: 1, oldEnd: 2, newEnd: 2 });
    expect(changedRange("ab", "xb")).toEqual({ start: 0, oldEnd: 1, newEnd: 1 });
    expect(changedRange("aa", "aaa")).toEqual({ start: 2, oldEnd: 2, newEnd: 3 });
    expect(changedRange("aaa", "aa")).toEqual({ start: 2, oldEnd: 3, newEnd: 2 });
  });

  it("keeps surrogate pairs at the edge codes whole", () => {
    expect(changedRange("a\udbff\udc00b", "a\udbff\udc01b")).toEqual({ start: 1, oldEnd: 3, newEnd: 3 });
    expect(changedRange("a\ud800\udfffb", "a\ud801\udfffb")).toEqual({ start: 1, oldEnd: 3, newEnd: 3 });
    expect(changedRange("a\udc00b", "a\udc00c")).toEqual({ start: 2, oldEnd: 3, newEnd: 3 });
    expect(changedRange("a\uff42", "b\uff42")).toEqual({ start: 0, oldEnd: 1, newEnd: 1 });
  });

  it("lists only well-formed notes, sorted by id", () => {
    const doc = new Y.Doc();
    for (const id of ["e", "d", "c", "b", "a", "f", "h", "g"]) createNote(doc, { x: 0, y: 0, id });
    const map = root(doc);
    map.set("bad id", rawNote({}));
    map.set("w-str", rawNote({ w: "100" }));
    map.set("h-bad", rawNote({ h: 10 }));
    map.set("w-bad", rawNote({ w: 10 }));
    map.set("x-str", rawNote({ x: "5" }));
    map.set("y-str", rawNote({ y: "5" }));
    map.set("c-bad", rawNote({ colour: "red" }));
    map.set("c-arr", rawNote({ colour: ["#aabbcc"] }));
    map.set("scalar", 5);
    expect(listNotes(doc).map((note) => note.id)).toEqual(["a", "b", "c", "d", "e", "f", "g", "h"]);
  });

  it("does not cut a text of exactly the limit that ends in a high surrogate", () => {
    const doc = new Y.Doc();
    const id = createNote(doc, { x: 0, y: 0 });
    noteText(doc, id).insert(0, "a".repeat(1999) + "\ud800");
    expect(listNotes(doc)[0]?.text.length).toBe(2000);
  });

  it("commits an edit at the end of the text", () => {
    const doc = new Y.Doc();
    const id = createNote(doc, { x: 0, y: 0, text: "abc" });
    expect(beginTextEdit(doc, id).commit("abX")).toBe(true);
    expect(noteText(doc, id).toJSON()).toBe("abX");
  });

  it("maps an edit past deleted characters", () => {
    const doc = new Y.Doc();
    const id = createNote(doc, { x: 0, y: 0, text: "abcdef" });
    setNoteText(doc, id, "abef");
    expect(beginTextEdit(doc, id).commit("abeZ")).toBe(true);
    expect(noteText(doc, id).toJSON()).toBe("abeZ");
  });

  it("maps an edit in the first of several runs", () => {
    const doc = new Y.Doc();
    const id = createNote(doc, { x: 0, y: 0, text: "mmm" });
    const ytext = noteText(doc, id);
    ytext.insert(0, "aaa");
    ytext.insert(6, "zzz");
    expect(beginTextEdit(doc, id).commit("aXammmzzz")).toBe(true);
    expect(ytext.toJSON()).toBe("aXammmzzz");
  });

  it("returns false when the note or its text is replaced", () => {
    const doc = new Y.Doc();
    const id = createNote(doc, { x: 0, y: 0, text: "abc" });
    const edit = beginTextEdit(doc, id);
    deleteNote(doc, id);
    expect(edit.commit("x")).toBe(false);

    const other = createNote(doc, { x: 0, y: 0, text: "abc" });
    const second = beginTextEdit(doc, other);
    (root(doc).get(other) as Y.Map<unknown>).set("text", new Y.Text("abc"));
    expect(second.commit("x")).toBe(false);
    expect(noteText(doc, other).toJSON()).toBe("abc");
  });

  it("replaces the whole text when an embed arrives after the edit began", () => {
    const doc = new Y.Doc();
    const id = createNote(doc, { x: 0, y: 0, text: "abc" });
    const edit = beginTextEdit(doc, id);
    noteText(doc, id).insertEmbed(1, { image: "i" });
    expect(edit.commit("abX")).toBe(true);
    expect(noteText(doc, id).toDelta()).toEqual([{ insert: "abX" }]);
  });
});
