import { createNote, listNotes } from "board-model";
import { afterEach, describe, expect, it } from "vitest";
import * as Y from "yjs";
import { startAgentHarness, waitFor, type AgentHarness } from "./agent-harness.ts";
import { visitBoard, type BoardVisit } from "./board-visit.ts";

let harness: AgentHarness | undefined;
const visits: BoardVisit[] = [];

afterEach(async () => {
  for (const visit of visits.splice(0)) visit.leave();
  await harness?.close();
  harness = undefined;
});

/** A local board of about `bytes` bytes, as an offline copy holds before it syncs. */
function offlineCopy(bytes: number): { doc: Y.Doc; notes: number } {
  const doc = new Y.Doc();
  let notes = 0;
  doc.transact(() => {
    for (; notes * 2000 < bytes; notes++) createNote(doc, { x: notes, y: 0, text: String(notes % 10).repeat(2000) });
  });
  return { doc, notes };
}

describe("req-002-full-board-message: one message may carry a board at its cap", () => {
  it("AC-1: a first sync of about 1.5 MiB arrives", async () => {
    harness = await startAgentHarness();
    const copy = offlineCopy(1.5 * 1024 * 1024);
    const ada = await harness.issuer.token("user-ada");
    visits.push(await visitBoard(harness, "big", ada, copy.doc));
    const grace = await harness.issuer.token("user-grace");
    await harness.admit(grace, "big");
    const reader = await visitBoard(harness, "big", grace);
    visits.push(reader);
    expect(await waitFor(() => listNotes(reader.doc).length === copy.notes, 5000)).toBe(true);
  });

  it("AC-2: a state past the cap stays out", async () => {
    harness = await startAgentHarness({ maxBoardBytes: 100_000 });
    const copy = offlineCopy(300_000);
    const ada = await harness.issuer.token("user-ada");
    const writer = await visitBoard(harness, "over", ada, copy.doc);
    visits.push(writer);
    expect(await waitFor(() => writer.closed() !== "", 3000)).toBe(true);
    const grace = await harness.issuer.token("user-grace");
    await harness.admit(grace, "over");
    const reader = await visitBoard(harness, "over", grace);
    visits.push(reader);
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(listNotes(reader.doc)).toEqual([]);
  });
});
