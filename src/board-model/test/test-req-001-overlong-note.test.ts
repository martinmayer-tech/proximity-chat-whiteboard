import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import { beginTextEdit, BoardModelError, createNote, setNoteText } from "../src/index.ts";

/** Two offline edits that merge into a note of 2,100 characters. */
function mergedNote(): { doc: Y.Doc; id: string; text: string } {
  const a = new Y.Doc();
  const id = createNote(a, { x: 0, y: 0, text: "" });
  const b = new Y.Doc();
  Y.applyUpdate(b, Y.encodeStateAsUpdate(a));
  setNoteText(a, id, "a".repeat(1500));
  setNoteText(b, id, "b".repeat(600));
  Y.applyUpdate(a, Y.encodeStateAsUpdate(b));
  const text = beginTextEdit(a, id).text;
  return { doc: a, id, text };
}

function fullText(doc: Y.Doc, id: string): string {
  return beginTextEdit(doc, id).text;
}

describe("req-001-overlong-note: an edit keeps a merged note's length", () => {
  it("AC-1: a one-character fix on a merged note of 2,100 characters lands", () => {
    const { doc, id, text } = mergedNote();
    expect(text).toHaveLength(2100);
    const fixed = `X${text.slice(1)}`;
    expect(beginTextEdit(doc, id).commit(fixed)).toBe(true);
    expect(fullText(doc, id)).toBe(fixed);

    const shorter = text.slice(10);
    setNoteText(doc, id, shorter);
    expect(fullText(doc, id)).toBe(shorter);
  });

  it("AC-2: growth past the merged length still throws", () => {
    const { doc, id, text } = mergedNote();
    expect(() => beginTextEdit(doc, id).commit(`${text}c`)).toThrow(BoardModelError);
    expect(() => setNoteText(doc, id, `${text}c`)).toThrow(BoardModelError);
    expect(fullText(doc, id)).toBe(text);
  });
});
