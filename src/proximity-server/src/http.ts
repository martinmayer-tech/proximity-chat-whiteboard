import { STATUS_CODES, type IncomingMessage, type ServerResponse } from "node:http";
import { isIP } from "node:net";
import type { Duplex } from "node:stream";
import { Refusal } from "./types.ts";

export const invalidRequest = () => new Refusal(400, "invalid-request");
export const notFound = () => new Refusal(404, "not-found");

/** Sends JSON, or no body, and never lets a cache keep the reply. */
export function send(response: ServerResponse, status: number, body?: unknown): void {
  response.setHeader("Cache-Control", "no-store");
  if (body !== undefined) response.setHeader("Content-Type", "application/json");
  response.writeHead(status);
  response.end(body === undefined ? undefined : JSON.stringify(body));
}

/** Refuses a method that a known path doesn't take, and names those that it takes. */
export function allowMethods(request: IncomingMessage, response: ServerResponse, methods: string[]): void {
  if (methods.includes(String(request.method))) return;
  response.setHeader("Allow", methods.join(", "));
  throw new Refusal(405, "method-not-allowed");
}

export function bearer(request: IncomingMessage): string | undefined {
  return /^Bearer ([^\s]+)$/i.exec(request.headers.authorization ?? "")?.[1];
}

/**
 * Splits the request target into its path and query. The path stays as the client wrote it,
 * because the URL parser would resolve an encoded `..` inside a space name.
 */
export function targetOf(request: IncomingMessage): { path: string; query: URLSearchParams } {
  // A proxy can send an absolute-form request line, which names the scheme and host.
  const target = String(request.url).replace(/^https?:\/\/[^/?#]*/i, "");
  const [path = "", ...rest] = target.split("?");
  return { path, query: new URLSearchParams(rest.join("?")) };
}

/** Decodes one part of a path. Gives `undefined` for a broken escape. */
export function decodePart(part: string): string | undefined {
  try {
    return decodeURIComponent(part);
  } catch {
    return undefined;
  }
}

/** Past this many bytes, an oversized body closes the connection instead of draining. */
const DRAIN_LIMIT_BYTES = 1024 * 1024;

/**
 * Reads a body of at most `maxBytes`. It reads an oversized body to its end without storing it,
 * so the client gets 413 instead of a reset. Past `DRAIN_LIMIT_BYTES` the connection closes.
 */
export function readBody(request: IncomingMessage, maxBytes: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    request.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size <= maxBytes) chunks.push(chunk);
      if (size > DRAIN_LIMIT_BYTES) request.destroy();
    });
    request.on("end", () => (size > maxBytes ? reject(new Refusal(413, "body-too-large")) : resolve(Buffer.concat(chunks).toString("utf8"))));
    // A client that leaves in the middle of a body never sends `end`, so the read settles here.
    request.on("error", () => reject(invalidRequest()));
    request.on("close", () => reject(invalidRequest()));
  });
}

export async function readJson(request: IncomingMessage, maxBytes: number): Promise<unknown> {
  if (!/^application\/json(;|$)/i.test(request.headers["content-type"] ?? "")) throw new Refusal(415, "unsupported-media-type");
  const text = await readBody(request, maxBytes);
  try {
    return JSON.parse(text);
  } catch {
    throw invalidRequest();
  }
}

/** Answers a refused upgrade with an HTTP error and a JSON code, then ends the connection. */
export function refuseUpgrade(socket: Duplex, refusal: Refusal): void {
  const body = JSON.stringify({ error: refusal.code });
  socket.end(
    `HTTP/1.1 ${refusal.status} ${STATUS_CODES[refusal.status]}\r\n` +
      `Content-Type: application/json\r\nCache-Control: no-store\r\nContent-Length: ${Buffer.byteLength(body)}\r\nConnection: close\r\n\r\n${body}`,
    // A client can keep its own side open for ever, so the service doesn't wait for it.
    () => socket.destroy(),
  );
}

/** The first four groups of an IPv6 address. One client can use every address in that network. */
function networkOf(address: string): string {
  const [head = "", tail] = new URL(`http://[${address}]`).hostname.slice(1, -1).split("::");
  const groups = (text: string) => (text === "" ? [] : text.split(":"));
  const last = groups(tail ?? "");
  const first = groups(head);
  return [...first, ...Array<string>(8 - first.length - last.length).fill("0"), ...last].slice(0, 4).join(":");
}

/**
 * Names the client behind a request, to count its connections. Behind a trusted proxy it is the last
 * forwarded address, because the proxy added that one and the client could write the others.
 */
export function clientOf(request: IncomingMessage, trustProxy: boolean): string {
  const forwarded = trustProxy ? String(request.headers["x-forwarded-for"] ?? "").split(",").at(-1)?.trim() : undefined;
  const address = forwarded && isIP(forwarded) ? forwarded : String(request.socket.remoteAddress);
  const bare = address.replace(/^::ffff:(?=\d+\.)/i, "").replace(/%.*$/, "");
  return isIP(bare) === 6 ? networkOf(bare) : bare;
}

/** What a log may hold of an unexpected error: its kind and where it arose, but not its message, which can quote input. */
export function faultOf(err: unknown): { kind: string; frames: string[] } {
  if (!(err instanceof Error)) return { kind: typeof err, frames: [] };
  return { kind: err.name, frames: (err.stack ?? "").split("\n").filter((line) => /^\s+at /.test(line)) };
}
