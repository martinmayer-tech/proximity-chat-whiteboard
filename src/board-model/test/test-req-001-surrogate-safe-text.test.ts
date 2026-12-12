import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import { createNote, listNotes, setNoteText } from "../src/index.ts";
import { NOTES_ROOT } from "../src/notes.ts";

/** Two replicas that pass each incremental update to the other. */
function pair(): [Y.Doc, Y.Doc] {
  const a = new Y.Doc();
  const b = new Y.Doc();
  a.on("update", (update: Uint8Array, origin: unknown) => origin !== "b" && Y.applyUpdate(b, update, "a"));
  b.on("update", (update: Uint8Array, origin: unknown) => origin !== "a" && Y.applyUpdate(a, update, "b"));
  return [a, b];
}

function textOf(doc: Y.Doc): string {
  return listNotes(doc)[0]?.text ?? "";
}

function fromState(doc: Y.Doc): Y.Doc {
  const copy = new Y.Doc();
  Y.applyUpdate(copy, Y.encodeStateAsUpdate(doc));
  return copy;
}

describe("req-001-surrogate-safe-text: text edits never split a surrogate pair", () => {
  it("AC-1: swapping emoji that share a high surrogate keeps both replicas intact", () => {
    const [a, b] = pair();
    const id = createNote(a, { x: 0, y: 0, text: "a😀b" });
    setNoteText(a, id, "a😁b");
    expect(textOf(a)).toBe("a😁b");
    expect(textOf(b)).toBe("a😁b");
    expect(textOf(fromState(a))).toBe("a😁b");
  });

  it("AC-2: swapping emoji that share a low surrogate keeps both replicas intact", () => {
    const [a, b] = pair();
    const id = createNote(a, { x: 0, y: 0, text: "x🈀y" });
    setNoteText(a, id, "x😀y");
    expect(textOf(b)).toBe("x😀y");
    expect(textOf(fromState(b))).not.toContain("�");
    setNoteText(b, id, "x🈀😀🈀y");
    setNoteText(b, id, "x😀😀😀y");
    expect(textOf(a)).toBe("x😀😀😀y");
    expect(textOf(fromState(a))).toBe("x😀😀😀y");
  });

  it("AC-3: listNotes cuts long merged text before a lone high surrogate", () => {
    const doc = new Y.Doc();
    const id = createNote(doc, { x: 0, y: 0, text: "" });
    // Concurrent inserts can merge past the limit, so the test writes the Y.Text directly.
    const text = doc.getMap<Y.Map<unknown>>(NOTES_ROOT).get(id)?.get("text") as Y.Text;
    text.insert(0, `${"a".repeat(1999)}😀`);
    const read = textOf(doc);
    expect(read).toBe("a".repeat(1999));
    expect(read.length).toBe(1999);
  });
});
