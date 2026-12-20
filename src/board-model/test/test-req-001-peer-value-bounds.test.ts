import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import {
  BoardModelError,
  MAX_ID_LENGTH,
  MAX_NAME_LENGTH,
  POSITION_LIMIT,
  createNote,
  listNotes,
  moveNote,
  readPresence,
  stampPresence,
} from "../src/index.ts";

const colour = "#d62828";

describe("req-001-peer-value-bounds: peer values stay inside fixed limits", () => {
  it("AC-1: the limits hold the agreed values", () => {
    expect(MAX_NAME_LENGTH).toBe(64);
    expect(MAX_ID_LENGTH).toBe(128);
    expect(POSITION_LIMIT).toBe(1e9);
  });

  it("AC-1: a long name gets cut to 64 characters on read and stamp", () => {
    const name = "n".repeat(500);
    const read = readPresence({ user: { id: "u", name, colour }, cursor: null });
    expect(read?.user.name).toBe("n".repeat(64));
    const stamped = stampPresence({ cursor: null }, { id: "u", name });
    expect(stamped?.user.name).toBe("n".repeat(64));
  });

  it("AC-1: a name at the limit stays whole", () => {
    const name = "m".repeat(64);
    expect(readPresence({ user: { id: "u", name, colour }, cursor: null })?.user.name).toBe(name);
  });

  it("AC-1: a cut never leaves half a surrogate pair", () => {
    const name = "a".repeat(63) + "\u{1F600}";
    expect(readPresence({ user: { id: "u", name, colour }, cursor: null })?.user.name).toBe("a".repeat(63));
  });

  it("AC-1: a cut keeps a whole surrogate pair inside the name", () => {
    const name = "\u{1F600}" + "a".repeat(100);
    expect(readPresence({ user: { id: "u", name, colour }, cursor: null })?.user.name).toBe("\u{1F600}" + "a".repeat(62));
  });

  it("AC-1: an id past 128 characters gives no presence", () => {
    const id = "i".repeat(129);
    expect(readPresence({ user: { id, name: "a", colour }, cursor: null })).toBeUndefined();
    expect(stampPresence({ cursor: null }, { id, name: "a" })).toBeUndefined();
    expect(readPresence({ user: { id: "i".repeat(128), name: "a", colour }, cursor: null })).toBeDefined();
  });

  it("AC-2: a write past the position limit throws", () => {
    const doc = new Y.Doc();
    expect(() => createNote(doc, { x: 2e9, y: 0 })).toThrow(BoardModelError);
    expect(() => createNote(doc, { x: 0, y: -2e9 })).toThrow(BoardModelError);
    const id = createNote(doc, { x: 1e9, y: -1e9 });
    expect(() => moveNote(doc, id, 0, 1e9 + 1)).toThrow(BoardModelError);
    expect(() => moveNote(doc, id, -1e9 - 1, 0)).toThrow(BoardModelError);
  });

  it("AC-2: a read skips a note past the position limit", () => {
    const doc = new Y.Doc();
    const id = createNote(doc, { x: 0, y: 0 });
    const far = createNote(doc, { x: 10, y: 10 });
    const note = doc.getMap<Y.Map<unknown>>("notes").get(far);
    note?.set("x", 2e9);
    expect(listNotes(doc).map((n) => n.id)).toEqual([id]);
    note?.set("x", 10);
    note?.set("y", -2e9);
    expect(listNotes(doc).map((n) => n.id)).toEqual([id]);
  });
});
