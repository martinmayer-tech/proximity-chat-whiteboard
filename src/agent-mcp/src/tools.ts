import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import * as z from "zod";
import { BoardApiError, type BoardClient } from "./board-client.ts";

export const SERVER_NAME = "agent-mcp";
export const SERVER_VERSION = "0.1.0";

// The shapes follow the limits in src/sync-server/docs/openapi.yaml, so bad input never reaches the API.
const boardId = z.string().regex(/^[a-z0-9-]{1,64}$/).describe("Board id, for example `alpha`");
const noteId = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/).describe("Note id from list_notes");
const position = z.number().min(-1_000_000_000).max(1_000_000_000);
const size = z.number().min(40).max(2000);
// The server counts UTF-16 code units, as `max` does (ADR-0044).
const text = z.string().max(2000).describe("Note text, at most 2,000 UTF-16 code units. An emoji counts as 2");
const colour = z.string().regex(/^#[0-9a-f]{6}$/);

interface ToolResult {
  [key: string]: unknown;
  content: Array<{ type: "text"; text: string }>;
  isError?: boolean;
}

function ok(value: unknown): ToolResult {
  return { content: [{ type: "text", text: JSON.stringify(value) }] };
}

function refused(code: string): ToolResult {
  return { content: [{ type: "text", text: `Error: ${code}` }], isError: true };
}

/** Counts running tool calls, so the process can wait for them before it exits (ADR-0034). */
export interface CallTracker {
  track<T>(call: Promise<T>): Promise<T>;
  /** Resolves once no call runs. */
  idle(): Promise<void>;
}

export function createCallTracker(): CallTracker {
  let running = 0;
  const waiting: Array<() => void> = [];
  return {
    async track(call) {
      running++;
      try {
        return await call;
      } finally {
        running--;
        if (running === 0) for (const resolve of waiting.splice(0)) resolve();
      }
    },
    idle() {
      return running === 0 ? Promise.resolve() : new Promise((resolve) => waiting.push(resolve));
    },
  };
}

/** Runs one call and turns an API refusal into a tool error with the server's code. */
async function attempt(call: () => Promise<unknown>): Promise<ToolResult> {
  try {
    return ok(await call());
  } catch (error) {
    if (error instanceof BoardApiError) return refused(error.code);
    return refused("internal-error");
  }
}

/** Builds the MCP server with the four note tools of ADR-0024. */
export function createBoardMcpServer(client: BoardClient, calls: CallTracker = createCallTracker()): McpServer {
  const server = new McpServer({ name: SERVER_NAME, version: SERVER_VERSION });
  const run = (call: () => Promise<unknown>) => calls.track(attempt(call));

  server.registerTool(
    "list_notes",
    {
      description: "List every note on a board that the agent token covers.",
      inputSchema: { boardId },
      annotations: { readOnlyHint: true },
    },
    ({ boardId }) => run(async () => ({ notes: await client.listNotes(boardId) })),
  );

  server.registerTool(
    "add_note",
    {
      description: "Add a note to a board. Needs a write token.",
      inputSchema: { boardId, x: position, y: position, w: size.optional(), h: size.optional(), text: text.optional(), colour: colour.optional() },
    },
    ({ boardId, ...note }) => run(async () => ({ note: await client.createNote(boardId, note) })),
  );

  server.registerTool(
    "update_note",
    {
      description: "Change a note's text, its position, or both. Give x and y together. Needs a write token.",
      inputSchema: { boardId, noteId, text: text.optional(), x: position.optional(), y: position.optional() },
    },
    ({ boardId, noteId, ...change }) => {
      const moves = change.x !== undefined || change.y !== undefined;
      if (moves && (change.x === undefined || change.y === undefined)) return Promise.resolve(refused("x-and-y-together"));
      if (!moves && change.text === undefined) return Promise.resolve(refused("nothing-to-change"));
      return run(async () => ({ note: await client.updateNote(boardId, noteId, change) }));
    },
  );

  server.registerTool(
    "delete_note",
    {
      description: "Delete a note from a board. Needs a write token.",
      inputSchema: { boardId, noteId },
      annotations: { destructiveHint: true },
    },
    ({ boardId, noteId }) =>
      run(async () => {
        await client.deleteNote(boardId, noteId);
        return { deleted: noteId };
      }),
  );

  return server;
}
