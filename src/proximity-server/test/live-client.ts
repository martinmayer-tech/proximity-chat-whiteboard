import type { ClientFrame, ServerFrame } from "proximity-model";
import { WebSocket } from "ws";

export type FrameOf<T extends ServerFrame["type"]> = Extract<ServerFrame, { type: T }>;

export interface LiveClient {
  socket: WebSocket;
  /** Every frame so far, in order. */
  frames: ServerFrame[];
  /** All frames of one type so far. */
  all<T extends ServerFrame["type"]>(type: T): FrameOf<T>[];
  /** The next unread frame of the type. Skips frames of other types. */
  next<T extends ServerFrame["type"]>(type: T): Promise<FrameOf<T>>;
  send(frame: ClientFrame): void;
  sendRaw(data: string | Buffer): void;
  /** Resolves with the close code and reason. */
  closed: Promise<{ code: number; reason: string }>;
}

/** Connects a small client to a socket address, and waits until it is open. */
export async function connectLive(url: string, options: { origin?: string; autoPong?: boolean } = {}): Promise<LiveClient> {
  const socket = new WebSocket(url, options);
  const frames: ServerFrame[] = [];
  const read = new Map<string, number>();
  let wake: (() => void)[] = [];
  const wakeAll = () => {
    const waiting = wake;
    wake = [];
    for (const resolve of waiting) resolve();
  };
  let end: { code: number; reason: string } | undefined;
  socket.on("message", (data: Buffer) => {
    frames.push(JSON.parse(data.toString()) as ServerFrame);
    wakeAll();
  });
  const closed = new Promise<{ code: number; reason: string }>((resolve) => {
    socket.on("close", (code, reason) => {
      end = { code, reason: reason.toString() };
      resolve(end);
      wakeAll();
    });
  });
  await new Promise<void>((resolve, reject) => {
    socket.once("open", resolve);
    socket.once("error", reject);
  });
  socket.on("error", () => undefined);
  const all = <T extends ServerFrame["type"]>(type: T) => frames.filter((frame): frame is FrameOf<T> => frame.type === type);
  return {
    socket,
    frames,
    all,
    async next(type) {
      const index = read.get(type) ?? 0;
      read.set(type, index + 1);
      for (;;) {
        const frame = all(type)[index];
        if (frame) return frame;
        if (end) throw new Error(`socket closed with ${end.code} ${end.reason} before a ${type} frame`);
        await new Promise<void>((resolve) => wake.push(resolve));
      }
    },
    send: (frame) => socket.send(JSON.stringify(frame)),
    sendRaw: (data) => socket.send(data),
    closed,
  };
}
