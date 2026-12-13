import { request } from "node:http";
import { listNotes } from "board-model";
import { afterEach, describe, expect, it } from "vitest";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";

let harness: AgentHarness | undefined;

afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

/** Sends the headers at once, and the body only after `beforeBody` runs. */
function slowPost(url: string, token: string, body: string, beforeBody: () => Promise<void>): Promise<number> {
  return new Promise((resolve, reject) => {
    const req = request(
      url,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) },
      },
      (res) => {
        res.resume();
        res.on("end", () => resolve(res.statusCode ?? 0));
      },
    );
    req.on("error", reject);
    req.flushHeaders();
    setTimeout(() => {
      beforeBody().then(() => req.end(body), reject);
    }, 100);
  });
}

describe("req-001-revoke-mid-request: a revoke stops a pending write", () => {
  it("AC-1: a write whose body arrives after the revoke gets 401, and the board stays unchanged", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const person = await harness.join("alpha", ada);
    const { id, token } = await harness.issue(ada, "write");
    const h = harness;

    const status = await slowPost(`${h.base}/api/v1/boards/alpha/notes`, token, JSON.stringify({ x: 1, y: 2, text: "late" }), async () => {
      expect(await h.revoke(ada, id)).toBe(204);
    });
    expect(status).toBe(401);
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(listNotes(person)).toEqual([]);
  });

  it("AC-2: a live token still writes", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const { token } = await harness.issue(ada, "write");
    const status = await slowPost(`${harness.base}/api/v1/boards/alpha/notes`, token, JSON.stringify({ x: 1, y: 2, text: "on time" }), async () => {});
    expect(status).toBe(201);
  });
});
