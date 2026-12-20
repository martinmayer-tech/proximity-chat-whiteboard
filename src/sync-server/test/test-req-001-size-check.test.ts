import { describe, expect, it } from "vitest";
import { createNote } from "board-model";
import * as Y from "yjs";
import { createSizeCap, MAX_BOARD_BYTES } from "../src/limits.ts";

const CAP = 20_000;
const LONG_TEXT = "x".repeat(2000);

/** Runs `change` on a copy of `doc` and returns the update it makes, without touching `doc`. */
function updateFrom(doc: Y.Doc, change: (copy: Y.Doc) => void): Uint8Array {
  const copy = new Y.Doc();
  Y.applyUpdate(copy, Y.encodeStateAsUpdate(doc));
  const before = Y.encodeStateVector(copy);
  change(copy);
  return Y.encodeStateAsUpdate(copy, before);
}

/** Fills a document with long notes until the next one would pass the cap. Returns the note ids. */
function fullBoard(doc: Y.Doc, allows: (doc: Y.Doc, update: Uint8Array) => boolean): string[] {
  const ids: string[] = [];
  for (let i = 0; i < 100; i++) {
    const id = `note-${i}`;
    const update = updateFrom(doc, (copy) => createNote(copy, { id, x: i, y: 0, text: LONG_TEXT }));
    if (!allows(doc, update)) return ids;
    Y.applyUpdate(doc, update);
    ids.push(id);
  }
  throw new Error("the board never filled");
}

describe("req-001-size-check", () => {
  it("AC-1: refuses an update that grows a board past the cap", () => {
    expect(MAX_BOARD_BYTES).toBe(4 * 1024 * 1024);
    const allows = createSizeCap(CAP);
    const doc = new Y.Doc();
    fullBoard(doc, allows);
    const size = Y.encodeStateAsUpdate(doc).byteLength;
    expect(size).toBeLessThanOrEqual(CAP);
    const update = updateFrom(doc, (copy) => createNote(copy, { id: "one-more", x: 0, y: 0, text: LONG_TEXT }));
    expect(allows(doc, update)).toBe(false);
    expect(Y.encodeStateAsUpdate(doc).byteLength).toBe(size);
  });

  it("AC-2: allows an update that removes a note from a full board", () => {
    const allows = createSizeCap(CAP);
    const doc = new Y.Doc();
    const ids = fullBoard(doc, allows);
    const update = updateFrom(doc, (copy) => copy.getMap("notes").delete(ids[0]!));
    expect(allows(doc, update)).toBe(true);
  });

  // Stryker instruments the code, so speed checks skip under mutation runs (ADR-0082).
  it.skipIf(process.env.STRYKER_MUTATOR_WORKER !== undefined)("AC-3: allows 1000 small updates on a small board in under 1 ms each on average", () => {
    const allows = createSizeCap(MAX_BOARD_BYTES);
    const doc = new Y.Doc();
    const updates: Uint8Array[] = [];
    doc.on("update", (update: Uint8Array) => updates.push(update));
    let elapsed = 0;
    for (let i = 0; i < 1000; i++) {
      createNote(doc, { id: `n-${i}`, x: i, y: i, text: "hi" });
      const update = updates.at(-1)!;
      const start = performance.now();
      expect(allows(doc, update)).toBe(true);
      elapsed += performance.now() - start;
    }
    expect(elapsed / 1000).toBeLessThan(1);
  });
});
