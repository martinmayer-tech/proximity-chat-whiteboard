import { createNote, deleteNote } from "board-model";
import { afterEach, describe, expect, it } from "vitest";
import * as Y from "yjs";
import { createSizeCap } from "../src/limits.ts";
import { startAgentHarness, waitFor, type AgentHarness } from "./agent-harness.ts";
import { visitBoard, type BoardVisit } from "./board-visit.ts";

const CAP = 100_000;
const sizeOf = (doc: Y.Doc): number => Y.encodeStateAsUpdate(doc).byteLength;

let harness: AgentHarness | undefined;
const visits: BoardVisit[] = [];

afterEach(async () => {
  for (const visit of visits.splice(0)) visit.leave();
  await harness?.close();
  harness = undefined;
});

/** Deletes 500 scattered characters in one transaction, from `start` on. Returns the next start. */
function deleteBatch(text: Y.Text, start: number): number {
  let position = start;
  text.doc?.transact(() => {
    for (let i = 0; i < 500 && position < text.length; i++) {
      text.delete(position, 1);
      position += 1;
    }
  });
  return position;
}

describe("req-001-weighted-estimate: scattered deletes count towards the cap", () => {
  it("AC-1: scattered deletes stay under the cap", () => {
    const allows = createSizeCap(CAP);
    const server = new Y.Doc();
    const client = new Y.Doc();
    // The largest client id gives the longest ids in the encoding.
    client.clientID = 0xffffffff;
    let pending: Uint8Array | undefined;
    client.on("update", (update: Uint8Array) => (pending = update));
    const send = (): boolean => {
      const update = pending as Uint8Array;
      const allowed = allows(server, update);
      if (allowed) Y.applyUpdate(server, update);
      return allowed;
    };
    const text = client.getText("t");
    text.insert(0, "a".repeat(60_000));
    expect(send()).toBe(true);
    let position = 0;
    let refused = false;
    while (position < text.length && !refused) {
      position = deleteBatch(text, position);
      refused = !send();
      expect(sizeOf(server)).toBeLessThanOrEqual(CAP);
    }
    expect(refused).toBe(true);
  });

  it("AC-2: the over-cap batch closes the connection", async () => {
    harness = await startAgentHarness({ maxBoardBytes: CAP });
    const ada = await harness.issuer.token("user-ada");
    const writer = await visitBoard(harness, "amp", ada);
    visits.push(writer);
    const text = writer.doc.getText("t");
    text.insert(0, "a".repeat(30_000));
    await new Promise((resolve) => setTimeout(resolve, 200));
    let position = 0;
    while (position < text.length && !writer.closed()) {
      position = deleteBatch(text, position);
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    expect(await waitFor(() => writer.closed() !== "", 2000)).toBe(true);
    // Hocuspocus 4 closes the document, so the reason arrives on the provider (see test-req-002-size-refusal).
    expect(writer.closed()).toMatch(/:board-too-large$/);
    const grace = await harness.issuer.token("user-grace");
    await harness.admit(grace, "amp");
    const reader = await visitBoard(harness, "amp", grace);
    visits.push(reader);
    expect(sizeOf(reader.doc)).toBeLessThanOrEqual(CAP);
    // Each batch waits 20 ms, so a slow CI runner needs more than the 5 s default.
  }, 20_000);

  it("AC-3: a shrinking delete still applies on a full board", () => {
    const allows = createSizeCap(CAP);
    const board = new Y.Doc();
    const ids: string[] = [];
    while (sizeOf(board) < (CAP * 3) / 4 + 2000) ids.push(createNote(board, { x: 0, y: 0, text: "n".repeat(1500) }));
    const copy = new Y.Doc();
    Y.applyUpdate(copy, Y.encodeStateAsUpdate(board));
    let update: Uint8Array | undefined;
    copy.on("update", (u: Uint8Array) => (update = u));
    deleteNote(copy, ids[0] as string);
    expect(allows(board, update as Uint8Array)).toBe(true);
  });
});
