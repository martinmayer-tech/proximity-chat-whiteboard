import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import { beginTextEdit, createNote, listNotes, setNoteText } from "../src/index.ts";

/** Makes "hello world", then adds an embed at the start and a bold mark, as raw Yjs from another client could. */
function noteWithEmbed(doc: Y.Doc): Y.Text {
  createNote(doc, { x: 0, y: 0, id: "n", text: "hello world" });
  const text = (doc.getMap("notes").get("n") as Y.Map<unknown>).get("text") as Y.Text;
  text.insertEmbed(0, { img: 1 });
  text.format(1, 5, { bold: true });
  return text;
}

const hasEmbed = (text: Y.Text) => (text.toDelta() as { insert: unknown }[]).some((op: { insert: unknown }) => typeof op.insert !== "string");

describe("req-001-embed-repair: edits stay exact beside embeds", () => {
  it("AC-1: set replaces a text with an embed", () => {
    const doc = new Y.Doc();
    const text = noteWithEmbed(doc);
    expect(listNotes(doc)[0]?.text).toBe("hello world");
    setNoteText(doc, "n", "hello there");
    expect(listNotes(doc)[0]?.text).toBe("hello there");
    expect(hasEmbed(text)).toBe(false);
  });

  it("AC-2: commit replaces a text with an embed", () => {
    const doc = new Y.Doc();
    noteWithEmbed(doc);
    const edit = beginTextEdit(doc, "n");
    expect(edit.text).toBe("hello world");
    expect(edit.commit("hello there")).toBe(true);
    expect(listNotes(doc)[0]?.text).toBe("hello there");
  });

  it("AC-3: replicas agree", () => {
    const a = new Y.Doc();
    const b = new Y.Doc();
    noteWithEmbed(a);
    Y.applyUpdate(b, Y.encodeStateAsUpdate(a));
    setNoteText(a, "n", "hello there");
    Y.applyUpdate(b, Y.encodeStateAsUpdate(a, Y.encodeStateVector(b)));
    expect(listNotes(a)[0]?.text).toBe("hello there");
    expect(listNotes(b)[0]?.text).toBe("hello there");
  });
});
