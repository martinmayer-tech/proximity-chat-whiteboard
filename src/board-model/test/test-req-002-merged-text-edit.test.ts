import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import { beginTextEdit, createNote, deleteNote, listNotes, setNoteText } from "../src/index.ts";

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

describe("req-002-merged-text-edit: a commit writes only the person's own change", () => {
  it("AC-1: an unchanged commit writes nothing and keeps the other edit", () => {
    const [a, b] = pair();
    const id = createNote(a, { x: 0, y: 0, text: "hello" });
    const edit = beginTextEdit(a, id);
    expect(edit.text).toBe("hello");
    setNoteText(b, id, "hello world");
    let sent = 0;
    a.on("update", (_update: Uint8Array, origin: unknown) => origin !== "b" && (sent += 1));
    expect(edit.commit("hello")).toBe(true);
    expect(sent).toBe(0);
    expect(textOf(a)).toBe("hello world");
    expect(textOf(b)).toBe("hello world");
  });

  it("AC-2: edits in different places merge", () => {
    const [a, b] = pair();
    const id = createNote(a, { x: 0, y: 0, text: "middle" });
    const edit = beginTextEdit(a, id);
    setNoteText(b, id, "start middle");
    expect(edit.commit("middle end")).toBe(true);
    expect(textOf(a)).toBe("start middle end");
    expect(textOf(b)).toBe("start middle end");

    const second = beginTextEdit(b, id);
    setNoteText(a, id, "start middle end!");
    expect(second.commit("begin middle end")).toBe(true);
    expect(textOf(a)).toBe("begin middle end!");
    expect(textOf(b)).toBe("begin middle end!");
  });

  it("AC-3: a commit on a deleted note returns false and throws nothing", () => {
    const [a, b] = pair();
    const id = createNote(a, { x: 0, y: 0, text: "gone soon" });
    const edit = beginTextEdit(a, id);
    deleteNote(b, id);
    expect(edit.commit("changed")).toBe(false);
    expect(listNotes(a)).toEqual([]);
    expect(listNotes(b)).toEqual([]);
  });
});
