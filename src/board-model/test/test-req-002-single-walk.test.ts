import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import { beginTextEdit, createNote, listNotes } from "../src/index.ts";

/** A note text of `count` one-character items. Each insert at the start makes its own item. */
function manyItems(count: number): Y.Doc {
  const source = new Y.Doc();
  createNote(source, { id: "n", x: 0, y: 0 });
  const text = (source.getMap("notes").get("n") as Y.Map<unknown>).get("text") as Y.Text;
  source.transact(() => {
    for (let i = 0; i < count; i++) text.insert(0, "z");
  });
  const doc = new Y.Doc();
  Y.applyUpdate(doc, Y.encodeStateAsUpdate(source));
  return doc;
}

describe("req-002-single-walk: an edit begins in one walk", () => {
  // Stryker instruments the code, so speed checks skip under mutation runs (ADR-0082).
  it.skipIf(process.env.STRYKER_MUTATOR_WORKER !== undefined)("AC-1: beginTextEdit on 64,000 items takes under 500 ms", () => {
    const doc = manyItems(64_000);
    const started = performance.now();
    const edit = beginTextEdit(doc, "n");
    expect(performance.now() - started).toBeLessThan(500);
    expect(edit.text).toHaveLength(64_000);
  });

  it("AC-2: remote inserts at each edge of the range survive", () => {
    const a = new Y.Doc();
    const id = createNote(a, { x: 0, y: 0, text: "one two three" });
    const b = new Y.Doc();
    Y.applyUpdate(b, Y.encodeStateAsUpdate(a));
    const edit = beginTextEdit(a, id);
    const remote = (b.getMap("notes").get(id) as Y.Map<unknown>).get("text") as Y.Text;
    b.transact(() => {
      remote.insert(7, "]");
      remote.insert(4, "[");
    });
    Y.applyUpdate(a, Y.encodeStateAsUpdate(b));
    expect(edit.commit("one TWO three")).toBe(true);
    expect(listNotes(a)[0]?.text).toBe("one [TWO] three");

    const many = manyItems(3);
    const small = beginTextEdit(many, "n");
    expect(small.commit("zaz")).toBe(true);
    expect(listNotes(many)[0]?.text).toBe("zaz");
  });
});
