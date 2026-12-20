import { createNote, listNotes } from "board-model";
import { describe, expect, it } from "vitest";
import * as Y from "yjs";
import { applyAgentEdit } from "../src/agent-edit.ts";
import { RouteError } from "../src/http.ts";
import { createSizeCap } from "../src/limits.ts";

/** Runs the callback inside a Yjs transaction, as the Hocuspocus direct connection does. */
const transactOn = (document: Y.Doc) => (apply: (doc: Y.Doc) => void) => {
  document.transact(() => apply(document));
  return Promise.resolve();
};

describe("req-001-acknowledged-edits: an agent edit lands or gets 409", () => {
  it("AC-1: a reset that starts after the connection opens refuses the edit with 409 and leaves the board alone", async () => {
    const document = new Y.Doc();
    let resetting = false;
    const transact = transactOn(document);
    const edit = applyAgentEdit(document, (copy) => createNote(copy, { x: 1, y: 2, text: "late" }), {
      isResetting: () => resetting,
      allowsSize: createSizeCap(1_000_000),
      // The reset starts in the gap between opening the connection and the write.
      transact: (apply) => {
        resetting = true;
        return transact(apply);
      },
    });
    await expect(edit).rejects.toMatchObject({ status: 409, code: "board-reset" });
    await expect(edit).rejects.toBeInstanceOf(RouteError);
    expect(listNotes(document)).toEqual([]);
  });

  it("AC-1: with no reset, the edit lands and returns the change's result", async () => {
    const document = new Y.Doc();
    const id = await applyAgentEdit(document, (copy) => createNote(copy, { x: 1, y: 2, text: "kept" }), {
      isResetting: () => false,
      allowsSize: createSizeCap(1_000_000),
      transact: transactOn(document),
    });
    expect(listNotes(document).map((note) => note.id)).toEqual([id]);
  });

  it("AC-2: a refused edit leaves the size estimate where it was", async () => {
    const document = new Y.Doc();
    const seen: number[] = [];
    const cap = createSizeCap(1_000_000);
    const allowsSize = (doc: Y.Doc, update: Uint8Array) => {
      seen.push(update.byteLength);
      return cap(doc, update);
    };
    let resetting = true;
    await expect(
      applyAgentEdit(document, (copy) => createNote(copy, { x: 1, y: 2, text: "refused" }), {
        isResetting: () => resetting,
        allowsSize,
        transact: transactOn(document),
      }),
    ).rejects.toMatchObject({ status: 409 });
    expect(seen).toEqual([]);
    resetting = false;
    await applyAgentEdit(document, (copy) => createNote(copy, { x: 3, y: 4, text: "next" }), {
      isResetting: () => resetting,
      allowsSize,
      transact: transactOn(document),
    });
    expect(seen).toHaveLength(1);
  });

  it("AC-2: an edit past the size cap gets 413 and leaves the board alone", async () => {
    const document = new Y.Doc();
    await expect(
      applyAgentEdit(document, (copy) => createNote(copy, { x: 1, y: 2, text: "x".repeat(500) }), {
        isResetting: () => false,
        allowsSize: () => false,
        transact: transactOn(document),
      }),
    ).rejects.toMatchObject({ status: 413, code: "board-too-large" });
    expect(listNotes(document)).toEqual([]);
  });
});
