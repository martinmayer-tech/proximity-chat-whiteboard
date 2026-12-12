import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import { beginTextEdit, createNote, listNotes, setNoteText } from "../src/index.ts";

/** Copies every change from A to B, as the sync server would. */
function sync(a: Y.Doc, b: Y.Doc): void {
  Y.applyUpdate(b, Y.encodeStateAsUpdate(a, Y.encodeStateVector(b)));
}

const textOn = (doc: Y.Doc) => listNotes(doc)[0]?.text;

describe("req-003-well-formed-text: every replica reads the same text", () => {
  it("AC-1: create gives the same text everywhere", () => {
    const a = new Y.Doc();
    const b = new Y.Doc();
    createNote(a, { x: 0, y: 0, id: "n", text: "x\ud800y" });
    sync(a, b);
    expect(textOn(a)).toBe("x�y");
    expect(textOn(b)).toBe("x�y");
  });

  it("AC-2: set gives the same text everywhere", () => {
    const a = new Y.Doc();
    const b = new Y.Doc();
    createNote(a, { x: 0, y: 0, id: "n", text: "ab" });
    sync(a, b);
    setNoteText(a, "n", "a\udc00b\u{1F600}");
    sync(a, b);
    expect(textOn(a)).toBe("a�b\u{1F600}");
    expect(textOn(b)).toBe("a�b\u{1F600}");
  });

  it("AC-3: commit gives the same text everywhere", () => {
    const a = new Y.Doc();
    const b = new Y.Doc();
    createNote(a, { x: 0, y: 0, id: "n", text: "z" });
    sync(a, b);
    expect(beginTextEdit(a, "n").commit("\ud83dz")).toBe(true);
    sync(a, b);
    expect(textOn(a)).toBe("�z");
    expect(textOn(b)).toBe("�z");
  });
});
