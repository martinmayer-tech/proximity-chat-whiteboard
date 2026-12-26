import { createNote, listNotes, META_ROOT, rebuildBoard, RETIRED_KEY, retiredClocks } from "board-model";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { visitBoard } from "./board-visit.ts";
import { createFlakyStore } from "./flaky-store.ts";

const BOARD = "board:alpha";

let harness: AgentHarness | undefined;
afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

/** Lets a writer change the board, then returns the state that the server stored. */
async function storedAfter(before: Uint8Array | null, change: (doc: Y.Doc) => void): Promise<Y.Doc> {
  const flaky = createFlakyStore();
  if (before) flaky.states.set(BOARD, before);
  harness = await startAgentHarness({ store: flaky.store });
  const writer = await visitBoard(harness, "alpha", await harness.issuer.token("ada"));
  change(writer.doc);
  createNote(writer.doc, { x: 5, y: 5, text: "last" });
  await new Promise((resolve) => setTimeout(resolve, 100));
  writer.leave();
  const stored = new Y.Doc();
  await vi.waitFor(() => {
    Y.applyUpdate(stored, flaky.states.get(BOARD) ?? Y.encodeStateAsUpdate(new Y.Doc()));
    expect(listNotes(stored).map((note) => note.text)).toContain("last");
  });
  return stored;
}

function resetBoard(): { state: Uint8Array; clocks: Map<number, number> } {
  const old = new Y.Doc();
  createNote(old, { x: 1, y: 1, text: "first" });
  const rebuilt = rebuildBoard(old);
  return { state: Y.encodeStateAsUpdate(rebuilt), clocks: retiredClocks(rebuilt) };
}

const FORGED = Y.encodeStateVector(new Map([[12345, 999_999]]));

describe("req-002-retired-record: a writer can't change the retired clocks", () => {
  it("AC-1: a deleted record comes back in the stored state", async () => {
    const board = resetBoard();
    expect(board.clocks.size).toBe(1);
    const stored = await storedAfter(board.state, (doc) => doc.getMap(META_ROOT).delete(RETIRED_KEY));
    expect(retiredClocks(stored)).toEqual(board.clocks);
  });

  it("AC-1: a forged record goes back to the original, however often it's forged", async () => {
    const board = resetBoard();
    const stored = await storedAfter(board.state, (doc) => {
      for (let i = 0; i < 5; i++) doc.getMap(META_ROOT).set(RETIRED_KEY, FORGED);
    });
    expect(retiredClocks(stored)).toEqual(board.clocks);
  });

  it("AC-1: a record forged on a board that had none is deleted", async () => {
    const stored = await storedAfter(null, (doc) => doc.getMap(META_ROOT).set(RETIRED_KEY, FORGED));
    expect(stored.getMap(META_ROOT).has(RETIRED_KEY)).toBe(false);
  });
});
