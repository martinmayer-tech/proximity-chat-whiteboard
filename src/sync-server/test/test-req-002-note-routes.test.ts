import { createNote, listNotes } from "board-model";
import { afterEach, describe, expect, it } from "vitest";
import * as Y from "yjs";
import { startAgentHarness, waitFor, type AgentHarness } from "./agent-harness.ts";

let harness: AgentHarness | undefined;

afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

interface Call {
  method?: string;
  token?: string;
  body?: unknown;
  path?: string;
}

async function call(h: AgentHarness, { method = "GET", token, body, path = "/api/v1/boards/alpha/notes" }: Call) {
  const response = await fetch(`${h.base}${path}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, json: text ? (JSON.parse(text) as Record<string, unknown>) : null };
}

describe("req-002-note-routes: agents edit notes over HTTP", () => {
  it("AC-1 and NFR-001: each edit reaches a connected person within 500 ms", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const person = await harness.join("alpha", ada);
    const { token } = await harness.issue(ada, "write");
    const times: number[] = [];

    let started = Date.now();
    const added = await call(harness, { method: "POST", token, body: { x: 10, y: 20, text: "hello" } });
    expect(added.status).toBe(201);
    const note = added.json?.note as { id: string };
    expect(await waitFor(() => listNotes(person).some((n) => n.id === note.id && n.text === "hello"), 500)).toBe(true);
    times.push(Date.now() - started);

    const listed = await call(harness, { token });
    expect(listed.status).toBe(200);
    expect(listed.json?.notes).toEqual([expect.objectContaining({ id: note.id, x: 10, y: 20, text: "hello" })]);

    started = Date.now();
    const path = `/api/v1/boards/alpha/notes/${note.id}`;
    const changed = await call(harness, { method: "PATCH", token, path, body: { text: "changed", x: 50, y: 60 } });
    expect(changed.status).toBe(200);
    expect(changed.json?.note).toMatchObject({ id: note.id, text: "changed", x: 50, y: 60 });
    expect(await waitFor(() => listNotes(person).some((n) => n.text === "changed" && n.x === 50), 500)).toBe(true);
    times.push(Date.now() - started);

    started = Date.now();
    expect((await call(harness, { method: "DELETE", token, path })).status).toBe(204);
    expect(await waitFor(() => listNotes(person).length === 0, 500)).toBe(true);
    times.push(Date.now() - started);
    console.log(`edit to person: ${times.join(", ")} ms`);
  });

  it("AC-2: the routes refuse callers outside the token's scope and access", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const person = await harness.join("alpha", ada);
    createNote(person, { x: 0, y: 0, text: "kept" });
    const write = await harness.issue(ada, "write");
    const read = await harness.issue(ada, "read");
    const revoked = await harness.issue(ada, "write");
    expect(await harness.revoke(ada, revoked.id)).toBe(204);

    expect((await call(harness, { token: ada })).status).toBe(401);
    expect((await call(harness, {})).status).toBe(401);
    expect((await call(harness, { token: revoked.token })).status).toBe(401);
    expect((await call(harness, { token: write.token, path: "/api/v1/boards/beta/notes" })).json).toEqual({ error: "out-of-scope" });
    const readPost = await call(harness, { method: "POST", token: read.token, body: { x: 0, y: 0 } });
    expect(readPost).toEqual({ status: 403, json: { error: "read-only" } });
    expect((await call(harness, { token: read.token })).status).toBe(200);
    const missing = { token: write.token, path: "/api/v1/boards/alpha/notes/missing" };
    expect((await call(harness, { ...missing, method: "PATCH", body: { text: "x" } })).status).toBe(404);
    expect((await call(harness, { ...missing, method: "DELETE" })).status).toBe(404);
    expect((await call(harness, { method: "POST", token: write.token, body: { x: "far" } })).status).toBe(400);
    expect((await call(harness, { method: "POST", token: write.token, body: "{" })).status).toBe(400);
    expect(listNotes(person).map((n) => n.text)).toEqual(["kept"]);

    const burst = await harness.issue(ada, "read");
    const statuses = await Promise.all(Array.from({ length: 21 }, () => call(harness as AgentHarness, { token: burst.token })));
    expect(statuses.filter((result) => result.status === 429)).toHaveLength(1);
  });

  it("AC-3: an edit that would pass the size cap gets 413 and changes nothing", async () => {
    harness = await startAgentHarness({ maxBoardBytes: 20_000 });
    const ada = await harness.issuer.token("user-ada");
    const person = await harness.join("alpha", ada);
    const { token } = await harness.issue(ada, "write");

    let refused: { status: number; json: Record<string, unknown> | null } | undefined;
    for (let i = 0; i < 15 && !refused; i += 1) {
      const result = await call(harness, { method: "POST", token, body: { x: i, y: 0, text: `${i}`.padEnd(2000, "x") } });
      if (result.status !== 201) refused = result;
    }
    expect(refused).toEqual({ status: 413, json: { error: "board-too-large" } });
    const count = (await call(harness, { token })).json?.notes as unknown[];
    expect(await waitFor(() => listNotes(person).length === count.length, 500)).toBe(true);
    expect(Y.encodeStateAsUpdate(person).byteLength).toBeLessThanOrEqual(20_000);
  });
});
