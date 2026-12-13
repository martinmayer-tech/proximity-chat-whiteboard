import { createNote, listNotes } from "board-model";
import pino from "pino";
import { afterEach, describe, expect, it } from "vitest";
import * as Y from "yjs";
import { startAgentHarness, waitFor, type AgentHarness } from "./agent-harness.ts";
import { visitBoard } from "./board-visit.ts";
import { createFlakyStore, logLines } from "./flaky-store.ts";

const harnesses: AgentHarness[] = [];

afterEach(async () => {
  for (const harness of harnesses.splice(0)) await harness.close();
});

function storedTexts(state: Uint8Array | undefined): string[] {
  if (!state) return [];
  const doc = new Y.Doc();
  Y.applyUpdate(doc, state);
  return listNotes(doc).map((note) => note.text);
}

describe("req-001-store-retry: a failed store retries until it works", () => {
  it("AC-1: an edit survives a failed store", async () => {
    const flaky = createFlakyStore();
    const harness = await startAgentHarness({ store: flaky.store, storeRetryMs: 200 });
    harnesses.push(harness);
    const visit = await visitBoard(harness, "outage", await harness.issuer.token("ada"));
    flaky.setFailing(true);
    createNote(visit.doc, { x: 1, y: 2, text: "kept through the outage" });
    // The debounced store runs 2 seconds after the edit and fails.
    await new Promise((resolve) => setTimeout(resolve, 2600));
    flaky.setFailing(false);
    visit.leave();
    expect(await waitFor(() => storedTexts(flaky.states.get("board:outage")).includes("kept through the outage"), 5000)).toBe(true);
  }, 15_000);

  it("AC-2: a failed store logs JSON", async () => {
    const flaky = createFlakyStore();
    const log = logLines();
    const harness = await startAgentHarness({ store: flaky.store, storeRetryMs: 200, logger: pino({}, log.stream) });
    harnesses.push(harness);
    const visit = await visitBoard(harness, "logged", await harness.issuer.token("ada"));
    flaky.setFailing(true);
    createNote(visit.doc, { x: 1, y: 2, text: "x" });
    expect(await waitFor(() => log.lines.some((line) => line["msg"] === "store failed" && line["documentName"] === "board:logged"), 5000)).toBe(true);
    flaky.setFailing(false);
    visit.leave();
  }, 15_000);
});
