import type { Person, ServerFrame } from "proximity-model";

/** Stands in for the browser's WebSocket. The test plays the service. */
export class FakeSocket extends EventTarget {
  readonly address: string;
  readonly sent: Record<string, unknown>[] = [];
  closed: number | null = null;
  /** A dead path: no ping gets its pong. */
  deaf = false;
  constructor(address: string) {
    super();
    this.address = address;
  }
  send(data: string): void {
    const frame = JSON.parse(data) as Record<string, unknown>;
    this.sent.push(frame);
    if (frame.type === "ping" && !this.deaf) void Promise.resolve().then(() => this.serve({ type: "pong" }));
  }
  close(code: number): void {
    this.closed ??= code;
  }
  open(): void {
    this.dispatchEvent(new Event("open"));
  }
  /** Sends any value, so a test can send a frame that breaks the contract. */
  raw(data: unknown): void {
    this.dispatchEvent(new MessageEvent("message", { data }));
  }
  serve(frame: ServerFrame): void {
    this.raw(JSON.stringify(frame));
  }
  drop(code: number, reason = ""): void {
    this.dispatchEvent(Object.assign(new Event("close"), { code, reason }));
  }
  /** The frames of one type that the page sent. */
  frames(type: string): Record<string, unknown>[] {
    return this.sent.filter((frame) => frame.type === type);
  }
}

export const DISTANCES = { reference: 100, fadeStart: 500, silence: 1000, close: 1200 };

export function person(peerId: string, x: number | null, more: Partial<Person> = {}): Person {
  return { peerId, userId: `user-${peerId}`, name: `Name ${peerId}`, position: x === null ? null : { x, y: 0 }, voice: "live", ...more };
}

type Welcome = Extract<ServerFrame, { type: "welcome" }>;

export function welcome(more: Partial<Welcome> = {}): Welcome {
  const peerId = more.peerId ?? "me";
  return {
    type: "welcome",
    peerId,
    userId: "user-me",
    name: "Me",
    app: "app",
    space: "floor-2",
    distances: DISTANCES,
    nearest: 20,
    maxLength: 10,
    voice: true,
    people: [person(peerId, null, { userId: "user-me", voice: "off" })],
    messages: [],
    ...more,
  };
}

/** Lets every promise that is ready run, without moving a fake clock. */
export async function settle(): Promise<void> {
  for (let i = 0; i < 30; i++) await Promise.resolve();
}
