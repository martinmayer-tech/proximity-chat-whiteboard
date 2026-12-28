import { STATUS_CODES, type IncomingMessage, type ServerResponse } from "node:http";
import type { Duplex } from "node:stream";
import { AuthUnavailable } from "./auth.ts";
import { BoardRefused } from "./membership.ts";

/** An HTTP refusal with a fixed error code. Routes never send other text. */
// Node strips types without transforms, so the class uses no constructor parameter properties.
export class RouteError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

/** Turns a failed check into 503 when it couldn't run, 403 for a person off the board, else 401 (ADR-0041, ADR-0093). */
export function refuseCheck(err: unknown): never {
  if (err instanceof RouteError) throw err;
  if (err instanceof BoardRefused) throw new RouteError(403, err.reason);
  if (err instanceof AuthUnavailable) throw new RouteError(503, "auth-unavailable");
  throw new RouteError(401, "unauthorised");
}

/** Sends JSON, or no body, and never lets a cache keep the reply. */
export function send(response: ServerResponse, status: number, body?: unknown): void {
  const headers: Record<string, string> = { "Cache-Control": "no-store" };
  if (body === undefined) {
    response.writeHead(status, headers);
    response.end();
    return;
  }
  response.writeHead(status, { ...headers, "Content-Type": "application/json" });
  response.end(JSON.stringify(body));
}

export function sendError(response: ServerResponse, err: RouteError): void {
  send(response, err.status, { error: err.code });
}

/** Refuses a page from another origin, and lets an allowed page read the answers (ADR-0061). */
export function allowPage(request: IncomingMessage, response: ServerResponse, allowedOrigins: ReadonlySet<string>): void {
  const origin = request.headers.origin;
  if (origin === undefined) return;
  if (!allowedOrigins.has(origin)) throw new RouteError(403, "origin-not-allowed");
  response.setHeader("Access-Control-Allow-Origin", origin);
  response.setHeader("Vary", "Origin");
}

/** Answers a browser preflight for the routes that a signed-in page calls. */
export function sendPreflight(response: ServerResponse): void {
  response.writeHead(204, {
    "Access-Control-Allow-Methods": "GET, POST, DELETE",
    "Access-Control-Allow-Headers": "authorization, content-type",
    "Access-Control-Max-Age": "600",
    "Cache-Control": "no-store",
  });
  response.end();
}

export function bearer(request: IncomingMessage): string | undefined {
  const match = /^Bearer ([^\s]+)$/i.exec(request.headers.authorization ?? "");
  return match?.[1];
}

export function pathOf(request: IncomingMessage): string {
  const target = request.url ?? "";
  // A proxy can send an absolute-form request line, which names the scheme and host (ADR-0054).
  if (/^https?:\/\//i.test(target)) {
    const rest = target.replace(/^https?:\/\/[^/?#]*/i, "");
    return (rest.startsWith("/") ? rest : `/${rest}`).split("?")[0] ?? "";
  }
  return target.split("?")[0] ?? "";
}

/** Past this many bytes, an oversized body closes the connection instead of draining (ADR-0044). */
export const DRAIN_LIMIT_BYTES = 1024 * 1024;

/**
 * Reads a JSON body of at most `maxBytes`. An oversized body is read to its end without storing,
 * so the client gets 413 instead of a reset (ADR-0044). Past `DRAIN_LIMIT_BYTES` the request closes.
 */
export async function readJson(request: IncomingMessage, maxBytes: number): Promise<unknown> {
  if (!/^application\/json(;|$)/i.test(request.headers["content-type"] ?? "")) {
    throw new RouteError(415, "unsupported-media-type");
  }
  const body = await new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    const tooLarge = new RouteError(413, "body-too-large");
    request.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > DRAIN_LIMIT_BYTES) {
        request.destroy();
        reject(tooLarge);
      } else if (size <= maxBytes) {
        chunks.push(chunk);
      }
    });
    request.on("end", () => (size > maxBytes ? reject(tooLarge) : resolve(Buffer.concat(chunks))));
    request.on("error", reject);
    // A client that leaves mid-body never sends `end`, so the read settles here.
    request.on("close", () => {
      if (!request.complete) reject(new RouteError(400, "invalid-request"));
    });
  });
  try {
    return JSON.parse(body.toString("utf8"));
  } catch {
    throw new RouteError(400, "invalid-request");
  }
}

/** Answers a refused WebSocket upgrade with an HTTP error and a JSON code, then closes the socket. */
export function refuseUpgrade(socket: Duplex, err: RouteError): void {
  const body = JSON.stringify({ error: err.code });
  socket.end(
    `HTTP/1.1 ${err.status} ${STATUS_CODES[err.status] ?? "Error"}\r\n` +
      `Content-Type: application/json\r\nCache-Control: no-store\r\nContent-Length: ${Buffer.byteLength(body)}\r\nConnection: close\r\n\r\n${body}`,
  );
}
