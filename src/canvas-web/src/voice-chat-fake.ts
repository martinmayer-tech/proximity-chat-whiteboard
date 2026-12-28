import type { Chat, ChatEvents, JoinOptions, Person, Point } from "proximity-client";

/** Stands in for the SDK's chat, for tests. It keeps the SDK's order of events. */
export class FakeChat {
  me: Person = person("me", { peerId: "peer-me" });
  people: readonly Person[] = [this.me];
  status: Chat["status"] = "connected";
  voice: Chat["voice"] = { status: "off", muted: false, available: true };
  hearing: readonly string[] = [];
  debug: Chat["debug"];
  readonly moves: Point[] = [];
  /** Each call in order, so a test can check that a move went before a join. */
  readonly calls: string[] = [];
  /** The error of the next voice join. */
  voiceError: Error | null = null;
  /** Holds the next voice join open until the test resolves it. */
  voiceGate: Promise<void> = Promise.resolve();
  private readonly handlers = new Map<string, Set<(value: never) => void>>();

  on<E extends keyof ChatEvents>(event: E, handler: (value: ChatEvents[E]) => void): () => void {
    const handlers = this.handlers.get(event) ?? new Set();
    this.handlers.set(event, handlers);
    handlers.add(handler);
    return () => handlers.delete(handler);
  }

  emit<E extends keyof ChatEvents>(event: E, value: ChatEvents[E]): void {
    for (const handler of this.handlers.get(event) ?? []) (handler as (value: ChatEvents[E]) => void)(value);
  }

  setPeople(...others: Person[]): void {
    this.people = [this.me, ...others];
    this.emit("people", this.people);
  }

  setVoice(change: Partial<Chat["voice"]>): void {
    this.voice = { ...this.voice, ...change };
    this.emit("voice", this.voice);
  }

  /** The connection drops or comes back. */
  setStatus(status: Chat["status"]): void {
    this.status = status;
    this.emit("status", status);
  }

  /** The service, or the SDK, ends the visit. */
  end(error: ChatEvents["error"]): void {
    this.setVoice({ status: "off" });
    this.setStatus("closed");
    this.emit("error", error);
  }

  move(point: Point): void {
    this.calls.push("move");
    this.moves.push(point);
  }

  async joinVoice(): Promise<void> {
    this.calls.push("joinVoice");
    this.setVoice({ status: "joining", muted: false });
    await this.voiceGate;
    if (this.voiceError) {
      this.setVoice({ status: "off" });
      throw this.voiceError;
    }
    this.setVoice({ status: "on" });
  }

  unmute(): Promise<void> {
    this.setVoice({ muted: false });
    return Promise.resolve();
  }

  mute(): void {
    this.setVoice({ muted: true });
  }

  leaveVoice(): void {
    this.calls.push("leaveVoice");
    this.setVoice({ status: "off" });
  }

  leave(): Promise<void> {
    this.calls.push("leave");
    this.status = "closed";
    return Promise.resolve();
  }
}

export function person(userId: string, change: Partial<Person> = {}): Person {
  return { peerId: `peer-${userId}`, userId, name: userId, position: null, voice: "off", ...change };
}

/** Stands in for `joinSpace`. The test settles each join by hand. */
export function fakeJoins() {
  const joins: { options: JoinOptions; resolve: (chat: FakeChat) => void; reject: (error: Error) => void }[] = [];
  const joinSpace = (options: JoinOptions): Promise<Chat> =>
    new Promise((resolve, reject) => {
      joins.push({ options, resolve: (chat) => resolve(chat as unknown as Chat), reject });
      options.signal?.addEventListener("abort", () => reject(new Error("aborted")));
    });
  return { joins, joinSpace };
}
