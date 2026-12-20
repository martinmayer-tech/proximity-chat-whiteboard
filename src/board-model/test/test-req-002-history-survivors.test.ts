import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import { createNote, listNotes } from "../src/notes.ts";
import { META_ROOT, RETIRED_KEY, holdsRetired, rebuildBoard, reapplyNotes, retiredClocks } from "../src/history.ts";

function docWithClient(client: number): Y.Doc {
  const doc = new Y.Doc();
  doc.clientID = client;
  return doc;
}

describe("req-002-board-model-survivors: history.ts", () => {
  it("exports the meta root and retired key names", () => {
    expect(META_ROOT).toBe("meta");
    expect(RETIRED_KEY).toBe("retiredClocks");
  });

  it("rebuildBoard skips non-map entries in the notes root", () => {
    const doc = new Y.Doc();
    createNote(doc, { id: "a", x: 1, y: 2, text: "hi" });
    doc.getMap("notes").set("junk", 5);
    const next = rebuildBoard(doc);
    expect(next.getMap("notes").has("junk")).toBe(false);
    expect(listNotes(next)).toEqual(listNotes(doc));
  });

  it("rebuildBoard writes a fresh Y.Text with the same content", () => {
    const doc = new Y.Doc();
    createNote(doc, { id: "a", x: 1, y: 2, text: "hello" });
    const next = rebuildBoard(doc);
    const note = next.getMap("notes").get("a") as Y.Map<unknown>;
    const text = note.get("text");
    expect(text).toBeInstanceOf(Y.Text);
    expect((text as Y.Text).toJSON()).toBe("hello");
    expect(text).not.toBe((doc.getMap("notes").get("a") as Y.Map<unknown>).get("text"));
  });

  it("retiredClocks is empty for a malformed record", () => {
    const doc = new Y.Doc();
    doc.getMap(META_ROOT).set(RETIRED_KEY, new Uint8Array([5]));
    expect(retiredClocks(doc).size).toBe(0);
  });

  it("holdsRetired accepts structs at or after the retired clock", () => {
    const doc = docWithClient(7);
    const text = doc.getText("t");
    text.insert(0, "abc");
    const sv = Y.encodeStateVector(doc);
    text.insert(3, "d");
    const diff = Y.encodeStateAsUpdate(doc, sv);
    expect(holdsRetired(diff, new Map([[7, 3]]))).toBe(false);
    expect(holdsRetired(diff, new Map([[8, 100]]))).toBe(false);
    expect(holdsRetired(diff, new Map([[7, 4]]))).toBe(true);
  });

  it("holdsRetired checks each delete range against the retired clock", () => {
    const doc = docWithClient(7);
    const text = doc.getText("t");
    text.insert(0, "abc");
    const sv = Y.encodeStateVector(doc);
    text.insert(3, "def");
    text.delete(3, 1);
    const late = Y.encodeStateAsUpdate(doc, sv);
    expect(holdsRetired(late, new Map([[7, 3]]))).toBe(false);
    expect(holdsRetired(late, new Map([[8, 1]]))).toBe(false);
    text.delete(0, 1);
    const both = Y.encodeStateAsUpdate(doc, Y.encodeStateVector(doc));
    expect(holdsRetired(both, new Map([[7, 3]]))).toBe(true);
  });

  const fields = [
    ["x", { x: 5 }],
    ["y", { y: 5 }],
    ["w", { w: 300 }],
    ["h", { h: 300 }],
    ["colour", { colour: "#000000" }],
    ["text", { text: "new" }],
  ] as const;
  for (const [name, patch] of fields) {
    it(`reapplyNotes writes a note whose ${name} alone differs`, () => {
      const doc = new Y.Doc();
      createNote(doc, { id: "a", x: 1, y: 2, text: "old" });
      const local = { ...listNotes(doc)[0]!, ...patch };
      expect(reapplyNotes(doc, [local])).toBe(1);
      expect(listNotes(doc)[0]).toEqual(local);
    });
  }

  it("reapplyNotes sets only the changed keys and keeps a matching embedded text", () => {
    const doc = new Y.Doc();
    createNote(doc, { id: "a", x: 1, y: 2, text: "ab" });
    const note = doc.getMap("notes").get("a") as Y.Map<unknown>;
    (note.get("text") as Y.Text).insertEmbed(1, { img: 1 });
    const local = { ...listNotes(doc)[0]!, x: 9 };
    const keys: string[] = [];
    note.observe((event) => keys.push(...event.keysChanged));
    expect(reapplyNotes(doc, [local])).toBe(1);
    expect(keys).toEqual(["x"]);
    expect((note.get("text") as Y.Text).length).toBe(3);
  });
});
