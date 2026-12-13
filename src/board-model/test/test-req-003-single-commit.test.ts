import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import { beginTextEdit, createNote, listNotes } from "../src/index.ts";

describe("req-003-single-commit: a TextEdit commits once", () => {
  it("AC-1: a second commit returns false and writes nothing", () => {
    const doc = new Y.Doc();
    const id = createNote(doc, { x: 0, y: 0, text: "hello" });
    const edit = beginTextEdit(doc, id);
    expect(edit.commit("hello world")).toBe(true);
    let writes = 0;
    doc.on("update", () => (writes += 1));
    expect(edit.commit("hello world")).toBe(false);
    expect(edit.commit("hello there")).toBe(false);
    expect(writes).toBe(0);
    expect(listNotes(doc)[0]?.text).toBe("hello world");
  });
});
