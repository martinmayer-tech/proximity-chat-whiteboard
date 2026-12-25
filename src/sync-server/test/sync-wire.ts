import WebSocket from "ws";

// Raw Hocuspocus frames for tests that must send what no provider sends (ADR-0090).

const AUTH = 2;
const SYNC = 0;
const CLOSE = 7;
const SYNC_STEP_1 = 0;

function varUint(value: number): number[] {
  const out: number[] = [];
  let rest = value;
  while (rest > 0x7f) {
    out.push((rest & 0x7f) | 0x80);
    rest >>>= 7;
  }
  out.push(rest);
  return out;
}

function varString(text: string): number[] {
  const bytes = Buffer.from(text, "utf8");
  return [...varUint(bytes.length), ...bytes];
}

function readVarUint(bytes: Buffer, at: number): [value: number, next: number] {
  let value = 0;
  let shift = 0;
  let next = at;
  for (;;) {
    const byte = bytes.readUInt8(next++);
    value += (byte & 0x7f) * 2 ** shift;
    if (byte < 0x80) return [value, next];
    shift += 7;
  }
}

function readVarString(bytes: Buffer, at: number): [text: string, next: number] {
  const [length, start] = readVarUint(bytes, at);
  return [bytes.subarray(start, start + length).toString("utf8"), start + length];
}

/** An auth frame for one board connection. The key is `board` or `board\0session`. */
export function authFrame(key: string, token = ""): Buffer {
  return Buffer.from([...varString(key), AUTH, 0, ...varString(token)]);
}

/** A sync step 1 frame with an empty state vector, which asks for the whole board. */
export function syncStep1Frame(key: string): Buffer {
  return Buffer.from([...varString(key), SYNC, SYNC_STEP_1, 1, 0]);
}

/** A raw socket that records each close reason the server sends, per connection key. */
export interface WireClient {
  socket: WebSocket;
  closes: Map<string, string>;
  frames: number;
}

export async function openWire(port: number): Promise<WireClient> {
  const socket = new WebSocket(`ws://127.0.0.1:${port}`);
  const client: WireClient = { socket, closes: new Map(), frames: 0 };
  socket.on("message", (data: Buffer) => {
    client.frames += 1;
    const [key, next] = readVarString(data, 0);
    const [type, rest] = readVarUint(data, next);
    if (type === CLOSE) client.closes.set(key, readVarString(data, rest)[0]);
  });
  await new Promise<void>((resolve, reject) => socket.once("open", resolve).once("error", reject));
  return client;
}

export async function waitFor(check: () => boolean, timeoutMs = 5000): Promise<void> {
  const start = Date.now();
  while (!check()) {
    if (Date.now() - start > timeoutMs) throw new Error("waitFor timed out");
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}
