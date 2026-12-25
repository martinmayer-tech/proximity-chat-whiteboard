import { createNote } from "board-model";
import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import { createSizeCap } from "../src/limits.ts";

const CAP = 100_000;
const LONG_TEXT = "x".repeat(2000);
/** Each offer copies the whole board, so the fill steps are large and the timeout allows a busy CI runner. */
const FILL = "a".repeat(500);
const TIMEOUT_MS = 20_000;

/** Runs `change` on a copy of `doc` and returns the update it makes, without touching `doc`. */
function updateFrom(doc: Y.Doc, change: (copy: Y.Doc) => void): Uint8Array {
  const copy = new Y.Doc();
  Y.applyUpdate(copy, Y.encodeStateAsUpdate(doc));
  const before = Y.encodeStateVector(copy);
  change(copy);
  return Y.encodeStateAsUpdate(copy, before);
}

/** Offers an update to the cap, and applies it when the cap allows it. */
function offer(doc: Y.Doc, allows: (doc: Y.Doc, update: Uint8Array) => boolean, change: (copy: Y.Doc) => void): boolean {
  const update = updateFrom(doc, change);
  if (!allows(doc, update)) return false;
  Y.applyUpdate(doc, update);
  return true;
}

/** A board filled with long notes to about 80% of the cap. */
function largeBoard(allows: (doc: Y.Doc, update: Uint8Array) => boolean): Y.Doc {
  const doc = new Y.Doc();
  for (let i = 0; Y.encodeStateAsUpdate(doc).byteLength < CAP * 0.8; i++) {
    expect(offer(doc, allows, (copy) => createNote(copy, { id: `note-${i}`, x: i, y: 0, text: LONG_TEXT }))).toBe(true);
  }
  return doc;
}

describe("req-001-measure-rarely: the size check measures only at the cap", () => {
  it("AC-1: keystrokes skip the measure", () => {
    let measures = 0;
    const allows = createSizeCap(CAP, () => measures++);
    const doc = largeBoard(allows);
    measures = 0;
    for (let i = 0; i < 200; i++) {
      expect(offer(doc, allows, (copy) => copy.getText("typing").insert(i, "a"))).toBe(true);
    }
    expect(measures).toBeLessThanOrEqual(2);
    // At the cap the check measures again, so the count above reflects real measures.
    let typed = 200;
    while (offer(doc, allows, (copy) => copy.getText("typing").insert(typed, FILL))) typed += FILL.length;
    expect(measures).toBeGreaterThan(2);
  }, TIMEOUT_MS);

  it("AC-2: the cap still holds", () => {
    const allows = createSizeCap(CAP);
    const doc = largeBoard(allows);
    let typed = 0;
    while (offer(doc, allows, (copy) => copy.getText("typing").insert(typed, FILL))) {
      typed += FILL.length;
      expect(Y.encodeStateAsUpdate(doc).byteLength).toBeLessThanOrEqual(CAP);
    }
    expect(typed).toBeGreaterThan(0);
    expect(offer(doc, allows, (copy) => copy.getText("typing").delete(0, 50))).toBe(true);
  }, TIMEOUT_MS);
});
