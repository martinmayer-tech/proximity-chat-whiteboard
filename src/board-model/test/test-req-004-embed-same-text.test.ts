import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import { createNote, listNotes, setNoteText } from "../src/index.ts";

describe("req-004-embed-same-text: a write of the same text drops an embed", () => {
  it("AC-1: the Yjs text length equals the string length after the write", () => {
    const doc = new Y.Doc();
    const id = createNote(doc, { x: 0, y: 0, text: "hello" });
    const text = (doc.getMap("notes").get(id) as Y.Map<unknown>).get("text") as Y.Text;
    text.insertEmbed(2, { image: "x" });
    expect(text.length).toBe(6);
    expect(text.toString()).toBe("hello");

    setNoteText(doc, id, "hello");
    expect(text.length).toBe(5);
    expect(listNotes(doc)[0]?.text).toBe("hello");
  });
});
