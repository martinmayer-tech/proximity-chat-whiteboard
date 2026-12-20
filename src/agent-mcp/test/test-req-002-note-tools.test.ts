import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { listNotes } from "board-model";
import { afterEach, describe, expect, it } from "vitest";
import { startAgentHarness, waitFor, type AgentHarness } from "../../sync-server/test/agent-harness.ts";
import { createBoardClient, type BoardClient } from "../src/board-client.ts";
import { createBoardMcpServer } from "../src/tools.ts";

let harness: AgentHarness | undefined;
const clients: Client[] = [];

afterEach(async () => {
  for (const client of clients.splice(0)) await client.close();
  await harness?.close();
  harness = undefined;
});

async function connect(board: BoardClient): Promise<Client> {
  const server = createBoardMcpServer(board);
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await server.connect(serverSide);
  const client = new Client({ name: "test-client", version: "0.0.0" });
  await client.connect(clientSide);
  clients.push(client);
  return client;
}

interface ToolResult {
  isError?: boolean;
  content: Array<{ type: string; text?: string }>;
}

async function use(client: Client, name: string, args: Record<string, unknown>) {
  const result = (await client.callTool({ name, arguments: args })) as ToolResult;
  const text = result.content[0]?.text ?? "";
  return { isError: result.isError === true, text, json: result.isError ? null : (JSON.parse(text) as Record<string, unknown>) };
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}

describe("req-002-note-tools: MCP tools work on boards through the API", () => {
  it("AC-1 and NFR-001: four tools edit notes that a person sees, with little overhead", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const person = await harness.join("alpha", ada);
    const { token } = await harness.issue(ada, "write");
    const board = createBoardClient({ baseUrl: harness.base, token });
    const client = await connect(board);

    const names = (await client.listTools()).tools.map((tool) => tool.name).sort();
    expect(names).toEqual(["add_note", "delete_note", "list_notes", "update_note"]);

    const added = await use(client, "add_note", { boardId: "alpha", x: 10, y: 20, text: "hello" });
    expect(added.isError).toBe(false);
    const note = added.json?.note as { id: string; text: string };
    expect(note.text).toBe("hello");
    expect(await waitFor(() => listNotes(person).some((n) => n.id === note.id && n.text === "hello"), 500)).toBe(true);

    const listed = await use(client, "list_notes", { boardId: "alpha" });
    expect(listed.json?.notes).toEqual([expect.objectContaining({ id: note.id, x: 10, y: 20, text: "hello" })]);

    const changed = await use(client, "update_note", { boardId: "alpha", noteId: note.id, text: "moved", x: 50, y: 60 });
    expect(changed.json?.note).toEqual(expect.objectContaining({ id: note.id, text: "moved", x: 50, y: 60 }));
    expect(await waitFor(() => listNotes(person).some((n) => n.id === note.id && n.x === 50 && n.text === "moved"), 500)).toBe(true);

    const deleted = await use(client, "delete_note", { boardId: "alpha", noteId: note.id });
    expect(deleted.json).toEqual({ deleted: note.id });
    expect(await waitFor(() => listNotes(person).length === 0, 500)).toBe(true);

    // A fresh token keeps the timing calls under the server's cap of 20 requests per second.
    const timer = await harness.issue(ada, "read");
    const timedBoard = createBoardClient({ baseUrl: harness.base, token: timer.token });
    const timedClient = await connect(timedBoard);
    const direct: number[] = [];
    const viaTool: number[] = [];
    for (let i = 0; i < 7; i += 1) {
      let started = performance.now();
      await timedBoard.listNotes("alpha");
      direct.push(performance.now() - started);
      started = performance.now();
      await use(timedClient, "list_notes", { boardId: "alpha" });
      viaTool.push(performance.now() - started);
    }
    expect(median(viaTool) - median(direct)).toBeLessThan(100);
  });

  it("AC-2: API refusals return tool errors with the server's code", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const person = await harness.join("alpha", ada);
    const reader = await harness.issue(ada, "read");
    const writer = await harness.issue(ada, "write", ["alpha"]);
    const readClient = await connect(createBoardClient({ baseUrl: harness.base, token: reader.token }));
    const writeClient = await connect(createBoardClient({ baseUrl: harness.base, token: writer.token }));

    const refused = await use(readClient, "add_note", { boardId: "alpha", x: 1, y: 1, text: "no" });
    expect(refused.isError).toBe(true);
    expect(refused.text).toContain("read-only");
    expect(refused.text).not.toContain(reader.token);

    const outside = await use(writeClient, "list_notes", { boardId: "beta" });
    expect(outside.isError).toBe(true);
    expect(outside.text).toContain("out-of-scope");
    expect(outside.text).not.toContain(writer.token);

    expect(listNotes(person)).toEqual([]);
  });

  it("AC-3: bad input stops at the tool and never reaches the API", async () => {
    let calls = 0;
    const spy: BoardClient = {
      listNotes: () => {
        calls += 1;
        return Promise.resolve([]);
      },
      createNote: () => {
        calls += 1;
        return Promise.reject(new Error("unexpected call"));
      },
      updateNote: () => {
        calls += 1;
        return Promise.reject(new Error("unexpected call"));
      },
      deleteNote: () => {
        calls += 1;
        return Promise.resolve();
      },
    };
    const client = await connect(spy);

    const badBoard = await use(client, "list_notes", { boardId: "Alpha" });
    const longText = await use(client, "add_note", { boardId: "alpha", x: 0, y: 0, text: "a".repeat(2001) });
    const halfMove = await use(client, "update_note", { boardId: "alpha", noteId: "n1", x: 5 });
    const emptyChange = await use(client, "update_note", { boardId: "alpha", noteId: "n1" });
    const badNote = await use(client, "delete_note", { boardId: "alpha", noteId: "../x" });
    for (const result of [badBoard, longText, halfMove, emptyChange, badNote]) expect(result.isError).toBe(true);
    expect(calls).toBe(0);
  });
});
