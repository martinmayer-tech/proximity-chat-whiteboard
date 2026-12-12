import * as z from "zod";

/** A note as the sync-server note routes return it (openapi.yaml, schema Note). */
export interface Note {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
  colour: string;
}

export interface NewNote {
  x: number;
  y: number;
  w?: number;
  h?: number;
  text?: string;
  colour?: string;
}

export interface NoteChange {
  text?: string;
  x?: number;
  y?: number;
}

/** A refused or failed call. The code is the server's error code, `http-{status}`, or `unreachable`. */
export class BoardApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string) {
    super(`board API refused the call: ${code}`);
    this.name = "BoardApiError";
    this.status = status;
    this.code = code;
  }
}

export interface BoardClient {
  listNotes(boardId: string): Promise<Note[]>;
  createNote(boardId: string, note: NewNote): Promise<Note>;
  updateNote(boardId: string, noteId: string, change: NoteChange): Promise<Note>;
  deleteNote(boardId: string, noteId: string): Promise<void>;
}

export interface BoardClientOptions {
  baseUrl: string;
  token: string;
  fetch?: typeof fetch;
  timeoutMs?: number;
}

const CODE = /^[a-z0-9-]{1,64}$/;

// The success bodies of the note routes in openapi.yaml. A body of any other shape gives `bad-response` (ADR-0034).
const noteShape = z.object({
  id: z.string(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  text: z.string(),
  colour: z.string(),
});
const notesBody = z.object({ notes: z.array(noteShape) });
const noteBody = z.object({ note: noteShape });

/** Reads a success body inside the error mapping, so a stalled body gives `unreachable`. */
async function readBody<T>(response: Response, schema: z.ZodType<T>): Promise<T> {
  let text: string;
  try {
    text = await response.text();
  } catch {
    throw new BoardApiError(0, "unreachable");
  }
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new BoardApiError(response.status, "bad-response");
  }
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw new BoardApiError(response.status, "bad-response");
  return parsed.data;
}

async function errorCode(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { error?: unknown };
    if (typeof body.error === "string" && CODE.test(body.error)) return body.error;
  } catch {
    // A body that is not JSON falls through to the status code.
  }
  return `http-${response.status}`;
}

/** Calls the four note routes in src/sync-server/docs/openapi.yaml and no other endpoint. */
export function createBoardClient(options: BoardClientOptions): BoardClient {
  const send = options.fetch ?? fetch;
  const timeoutMs = options.timeoutMs ?? 10_000;

  async function call(method: string, path: string, body?: unknown): Promise<Response> {
    const headers: Record<string, string> = { Authorization: `Bearer ${options.token}` };
    if (body !== undefined) headers["Content-Type"] = "application/json";
    let response: Response;
    try {
      response = await send(`${options.baseUrl}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
        // A redirect would carry the token to another server, so a 3xx stays an error (ADR-0034).
        redirect: "manual",
      });
    } catch {
      throw new BoardApiError(0, "unreachable");
    }
    if (!response.ok) throw new BoardApiError(response.status, await errorCode(response));
    return response;
  }

  const notes = (boardId: string) => `/api/v1/boards/${encodeURIComponent(boardId)}/notes`;
  const one = (boardId: string, noteId: string) => `${notes(boardId)}/${encodeURIComponent(noteId)}`;

  return {
    async listNotes(boardId) {
      const response = await call("GET", notes(boardId));
      return (await readBody(response, notesBody)).notes;
    },
    async createNote(boardId, note) {
      const response = await call("POST", notes(boardId), note);
      return (await readBody(response, noteBody)).note;
    },
    async updateNote(boardId, noteId, change) {
      const response = await call("PATCH", one(boardId, noteId), change);
      return (await readBody(response, noteBody)).note;
    },
    async deleteNote(boardId, noteId) {
      await call("DELETE", one(boardId, noteId));
    },
  };
}
