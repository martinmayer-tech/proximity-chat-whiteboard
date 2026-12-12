import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import { BoardModelError, beginTextEdit, listNotes, setNoteText } from "../src/index.ts";

/** Stores a note whose text is a bold `Y.XmlText`, as raw Yjs from another client could. */
function markupNote(): Y.Doc {
  const doc = new Y.Doc();
  const note = new Y.Map<unknown>();
  for (const [key, value] of Object.entries({ x: 0, y: 0, w: 100, h: 100, colour: "#ffffff" })) note.set(key, value);
  const text = new Y.XmlText("abc");
  note.set("text", text);
  doc.getMap("notes").set("n", note);
  text.format(0, 3, { b: true });
  return doc;
}

describe("req-002-exact-text-type: markup types read as malformed", () => {
  it("AC-1: a markup type stays out of the list", () => {
    expect(listNotes(markupNote())).toEqual([]);
  });

  it("AC-2: edits to a markup type fail", () => {
    const doc = markupNote();
    expect(() => setNoteText(doc, "n", "abd")).toThrow(BoardModelError);
    expect(() => beginTextEdit(doc, "n")).toThrow(BoardModelError);
  });
});
