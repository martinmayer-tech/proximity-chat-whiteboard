import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import { beginTextEdit, createNote } from "../src/index.ts";

function fullText(doc: Y.Doc, id: string): string {
  return ((doc.getMap("notes").get(id) as Y.Map<unknown>).get("text") as Y.Text).toString();
}

describe("req-005-line-ends: a commit keeps CR and CRLF line ends", () => {
  it("AC-1: the same text with LF line ends writes nothing", () => {
    const doc = new Y.Doc();
    const id = createNote(doc, { x: 0, y: 0, text: "a\r\nb\rc\nd" });
    const edit = beginTextEdit(doc, id);
    let writes = 0;
    doc.on("update", () => (writes += 1));
    expect(edit.commit("a\nb\nc\nd")).toBe(true);
    expect(writes).toBe(0);
    expect(fullText(doc, id)).toBe("a\r\nb\rc\nd");
  });

  it("AC-2: an edit keeps the other line ends", () => {
    const doc = new Y.Doc();
    const id = createNote(doc, { x: 0, y: 0, text: "a\r\nb\r\nc" });
    expect(beginTextEdit(doc, id).commit("a\nB\nc")).toBe(true);
    expect(fullText(doc, id)).toBe("a\r\nB\r\nc");

    const end = createNote(doc, { x: 0, y: 0, text: "x\r\n" });
    expect(beginTextEdit(doc, end).commit("x\ny")).toBe(true);
    expect(fullText(doc, end)).toBe("x\r\ny");
  });
});
