import type { IncomingMessage, ServerResponse } from "node:http";
import { AuthUnavailable } from "./auth.ts";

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

/** Turns a failed token check into 503 when it couldn't run, else 401 (ADR-0041). */
export function refuseCheck(err: unknown): never {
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

export function bearer(request: IncomingMessage): string | undefined {
  const match = /^Bearer ([^\s]+)$/i.exec(request.headers.authorization ?? "");
  return match?.[1];
}

export function pathOf(request: IncomingMessage): string {
  return (request.url ?? "").split("?")[0] ?? "";
}

/** Reads a JSON body of at most `maxBytes`. */
export async function readJson(request: IncomingMessage, maxBytes: number): Promise<unknown> {
  if (!/^application\/json(;|$)/i.test(request.headers["content-type"] ?? "")) {
    throw new RouteError(415, "unsupported-media-type");
  }
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > maxBytes) throw new RouteError(413, "body-too-large");
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new RouteError(400, "invalid-request");
  }
}
