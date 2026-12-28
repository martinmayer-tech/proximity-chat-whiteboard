import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { RevocationHandlers } from "../src/revocations.ts";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { visitBoard, type BoardVisit } from "./board-visit.ts";
import { createFlakyStore, type FlakyStore } from "./flaky-store.ts";
import { openStream, type StreamClient } from "./stream-client.ts";

describe("req-002-revoke-recovery: the check of every open connection", () => {
  let harness: AgentHarness;
  let flaky: FlakyStore;
  let handlers: RevocationHandlers;
  const stopped = vi.fn(() => Promise.resolve());
  let ids: { gone: string; goneStream: string };
  let open: Record<"goneAgent" | "liveAgent" | "bo" | "boElsewhere" | "ada", BoardVisit>;
  let streams: Record<"gone" | "cy" | "live", StreamClient>;

  beforeEach(async () => {
    flaky = createFlakyStore();
    stopped.mockClear();
    flaky.store.listen = (given) => {
      handlers = given;
      return Promise.resolve(stopped);
    };
    harness = await startAgentHarness({ store: flaky.store });
    const ada = await harness.issuer.token("ada");
    const bo = await harness.issuer.token("bo");
    await harness.admit(ada);
    await harness.admit(bo);
    const gone = await harness.issue(ada, "write");
    const live = await harness.issue(ada, "write");
    // These two hold a stream and no socket, so the check must find them through the stream alone.
    const goneStream = await harness.issue(ada, "read");
    const cyAgent = await harness.issue(await harness.issuer.token("cy"), "read");
    ids = { gone: gone.id, goneStream: goneStream.id };
    open = {
      goneAgent: await visitBoard(harness, "alpha", gone.token),
      liveAgent: await visitBoard(harness, "alpha", live.token),
      bo: await visitBoard(harness, "alpha", bo),
      boElsewhere: await visitBoard(harness, "beta", bo),
      ada: await visitBoard(harness, "alpha", ada),
    };
    streams = { gone: openStream(harness, goneStream.token), cy: openStream(harness, cyAgent.token), live: openStream(harness, live.token) };
    await Promise.all(Object.values(streams).map((stream) => stream.opened));
  });
  afterEach(async () => {
    flaky.setFailing(false);
    for (const visit of Object.values(open)) visit.leave();
    await harness.close();
  });
  const closes = () => Object.fromEntries(Object.entries(open).map(([name, visit]) => [name, visit.closed()]));
  const nobody = { goneAgent: "", liveAgent: "", bo: "", boElsewhere: "", ada: "" };

  it("AC-1: it closes a revoked token and a removed member, and nobody else", async () => {
    await handlers.checkAll();
    await flaky.store.agentTokens.revoke("ada", ids.gone);
    await flaky.store.agentTokens.revoke("ada", ids.goneStream);
    await flaky.store.members.remove("board:alpha", "bo");
    await flaky.store.members.remove("board:alpha", "cy");
    await new Promise((resolve) => setTimeout(resolve, 100));
    // Nothing closes before the check, since these changes skipped the server.
    expect(closes()).toEqual(nobody);

    await handlers.checkAll();
    await vi.waitFor(() => expect(closes()).toEqual({ ...nobody, goneAgent: "1000:token-revoked", bo: "1000:not-a-member" }));
    expect(await streams.gone.closed).toEqual({ code: 4401, reason: "token-revoked" });
    expect(await streams.cy.closed).toEqual({ code: 4403, reason: "not-a-member" });
    expect(streams.live.socket.readyState).toBe(streams.live.socket.OPEN);
  });

  it("AC-1: an outage fails the check and closes nobody", async () => {
    await flaky.store.agentTokens.revoke("ada", ids.gone);
    flaky.setFailing(true);
    await expect(handlers.checkAll()).rejects.toThrow();
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(closes()).toEqual(nobody);
  });

  it("AC-3: the server stops the listener", async () => {
    expect(stopped).not.toHaveBeenCalled();
    await harness.server.destroy();
    expect(stopped).toHaveBeenCalledTimes(1);
  });
});
