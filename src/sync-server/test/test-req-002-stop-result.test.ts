import { createNote } from "board-model";
import pino from "pino";
import { describe, expect, it } from "vitest";
import { exitCodeAfterStop } from "../src/stop.ts";
import { startAgentHarness } from "./agent-harness.ts";
import { visitBoard } from "./board-visit.ts";
import { createFlakyStore, logLines } from "./flaky-store.ts";

describe("req-002-stop-result: a stop names the boards it could not store", () => {
  it("AC-1: destroy names unstored boards", async () => {
    const flaky = createFlakyStore();
    const harness = await startAgentHarness({ store: flaky.store, storeRetryMs: 200 });
    const visit = await visitBoard(harness, "lost", await harness.issuer.token("ada"));
    flaky.setFailing(true);
    createNote(visit.doc, { x: 1, y: 2, text: "not stored" });
    await new Promise((resolve) => setTimeout(resolve, 100));
    const unstored = await harness.server.destroy();
    visit.leave();
    await harness.close();
    expect(unstored).toEqual(["board:lost"]);
    const log = logLines();
    expect(exitCodeAfterStop(unstored, pino({}, log.stream))).toBe(1);
    expect(log.lines).toContainEqual(expect.objectContaining({ level: 50, msg: "boards not stored", boards: ["board:lost"] }));
  }, 15_000);

  it("AC-2: a clean stop names none", async () => {
    const flaky = createFlakyStore();
    const harness = await startAgentHarness({ store: flaky.store });
    const visit = await visitBoard(harness, "kept", await harness.issuer.token("ada"));
    createNote(visit.doc, { x: 1, y: 2, text: "stored" });
    await new Promise((resolve) => setTimeout(resolve, 100));
    const unstored = await harness.server.destroy();
    visit.leave();
    await harness.close();
    expect(unstored).toEqual([]);
    expect(flaky.states.has("board:kept")).toBe(true);
    expect(exitCodeAfterStop(unstored, pino({ level: "silent" }))).toBe(0);
  }, 15_000);
});
