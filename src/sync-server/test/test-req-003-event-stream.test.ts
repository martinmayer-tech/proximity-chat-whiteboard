import { createNote, type Note } from "board-model";
import { afterEach, describe, expect, it } from "vitest";
import WebSocket from "ws";
import { startAgentHarness, waitFor, type AgentHarness } from "./agent-harness.ts";

let harness: AgentHarness | undefined;
const sockets: WebSocket[] = [];

afterEach(async () => {
  for (const socket of sockets.splice(0)) socket.terminate();
  await harness?.close();
  harness = undefined;
});

interface Stream {
  messages: { type: string; notes: Note[] }[];
  closed: Promise<number>;
  opened: Promise<void>;
}

function stream(h: AgentHarness, token: string | undefined, board = "alpha"): Stream {
  const socket = new WebSocket(`ws://127.0.0.1:${h.server.port}/api/v1/boards/${board}/events`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  sockets.push(socket);
  // A refused upgrade also emits an error. The promises below carry the outcome.
  socket.on("error", () => undefined);
  const messages: Stream["messages"] = [];
  socket.on("message", (data) => messages.push(JSON.parse((data as Buffer).toString("utf8")) as Stream["messages"][number]));
  return {
    messages,
    opened: new Promise((resolve, reject) => {
      socket.once("open", () => resolve());
      socket.once("unexpected-response", (_request, response) => reject(new Error(String(response.statusCode))));
    }),
    closed: new Promise((resolve) => socket.once("close", (code) => resolve(code))),
  };
}

describe("req-003-event-stream: agents follow a board over a WebSocket", () => {
  it("AC-1 and NFR-002: sends the notes on open and each change within 500 ms", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const person = await harness.join("alpha", ada);
    createNote(person, { x: 0, y: 0, text: "first" });
    const { token } = await harness.issue(ada, "read");

    const events = stream(harness, token);
    await events.opened;
    expect(await waitFor(() => events.messages.length > 0, 1000)).toBe(true);
    expect(events.messages[0]?.type).toBe("notes");
    expect(events.messages[0]?.notes.map((note) => note.text)).toEqual(["first"]);

    const started = Date.now();
    createNote(person, { x: 10, y: 0, text: "second" });
    const arrived = await waitFor(() => events.messages.some((message) => message.notes.length === 2), 500);
    console.log(`change to stream: ${Date.now() - started} ms`);
    expect(arrived).toBe(true);
  });

  it("AC-2: refuses an upgrade with no token, a person token, or a board outside the scope", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const { token } = await harness.issue(ada, "read");

    await expect(stream(harness, undefined).opened).rejects.toThrow("401");
    await expect(stream(harness, ada).opened).rejects.toThrow("401");
    await expect(stream(harness, token, "beta").opened).rejects.toThrow("403");
  });

  it("AC-3: a revoke closes the stream with code 4401 within 1 second", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const { id, token } = await harness.issue(ada, "write");
    const events = stream(harness, token);
    await events.opened;

    const started = Date.now();
    expect(await harness.revoke(ada, id)).toBe(204);
    const code = await Promise.race([events.closed, new Promise<number>((resolve) => setTimeout(() => resolve(-1), 1000))]);
    console.log(`revoke to stream close: ${Date.now() - started} ms`);
    expect(code).toBe(4401);
  });
});
