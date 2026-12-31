import type { Distances, Person, Point, ServerFrame, SpaceMessage } from "proximity-model";
import { parseFacing, parsePoint } from "proximity-model";
import { Connection, type ConnectionParts, type SpaceFrame } from "./connection.ts";
import { ChatError } from "./errors.ts";
import { SpaceState } from "./space.ts";
import { SpatialGraph, type EarLevels, type GraphParts, type SpatialTargets } from "./spatial.ts";
import { throttle } from "./timing.ts";
import { VoiceSession, type VoiceInfo, type VoiceParts, type VoiceStats } from "./voice.ts";

const SPACE_NAME = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
/** About 20 moves a second. The service drops anything over 30. */
const MOVE_MS = 50;
/** Who hears whom changes slowly, so ten checks a second are plenty. */
const HEARING_MS = 100;
/** A message with no answer by now fails. */
const REPLY_TIMEOUT_MS = 10_000;

export type ChatStatus = "connected" | "reconnecting" | "closed";

export interface ChatEvents {
  /** Someone came, went, moved, or changed voice. The list includes this person. */
  people: readonly Person[];
  message: SpaceMessage;
  voice: VoiceInfo;
  status: ChatStatus;
  /** The peers whose voices play now. */
  hearing: readonly string[];
  /** The peers who talk now, out of this person and those in `hearing`. */
  speaking: readonly string[];
  error: ChatError;
}

export interface JoinOptions {
  /** The address of the service, such as `https://chat.example.com`. */
  url: string;
  space: string;
  /** Gives a current token. The SDK calls it on each join and before the token ends. */
  accessToken: () => string | Promise<string>;
  /** Gives a fresh one-time ticket from the app's backend. The SDK calls it on each join. */
  ticket?: () => string | Promise<string>;
  position?: Point;
  /** Stops a join that still runs. After the welcome, `leave` ends the visit. */
  signal?: AbortSignal;
  /** Changes the microphone settings. Echo cancellation, noise suppression, and gain control are on by default. */
  microphone?: MediaTrackConstraints;
  /** Adds `chat.debug`, which costs some work per voice. For tests. */
  debug?: boolean;
}

export interface ChatDebug {
  levels(): EarLevels;
  targets(): SpatialTargets;
  stats(): Promise<VoiceStats[]>;
}

export interface Chat {
  readonly me: Person;
  readonly people: readonly Person[];
  /** Oldest first. */
  readonly messages: readonly SpaceMessage[];
  readonly status: ChatStatus;
  readonly voice: VoiceInfo;
  readonly hearing: readonly string[];
  readonly speaking: readonly string[];
  readonly distances: Distances;
  /** The most characters in one message. */
  readonly maxLength: number;
  readonly debug: ChatDebug | undefined;
  /** Call it as often as you like. It ignores a point that isn't two finite numbers within a billion of zero. */
  move(point: Point): void;
  /**
   * Turns this person, in degrees. 0 is up the page, 90 is right, and `null` faces nowhere. It turns what this person
   * hears, and others hear them more quietly from behind. Call it as often as you like. It ignores a value that is no number.
   */
  face(degrees: number | null): void;
  /** Resolves once others can hear this person. Call it inside a click. */
  joinVoice(options?: { muted?: boolean }): Promise<void>;
  /** Joins voice first if needed. */
  unmute(): Promise<void>;
  mute(): void;
  leaveVoice(): void;
  /** Resolves with the message once the service sent it to everyone. */
  send(text: string, position?: Point): Promise<SpaceMessage>;
  /**
   * How loud a person in `speaking` is now, from 0 to 1, before distance makes them quieter. It measures on each call,
   * so call it from your drawing loop. It gives 0 for anyone who is not this person or in `hearing`.
   */
  level(peerId: string): number;
  /** Returns a function that stops the calls. */
  on<E extends keyof ChatEvents>(event: E, handler: (value: ChatEvents[E]) => void): () => void;
  leave(): Promise<void>;
}

/** The browser features that tests replace. */
export interface BrowserParts extends ConnectionParts, GraphParts, Omit<VoiceParts, "createGraph"> {}

/** Turns the address of the service into the address of a space's socket. */
export function liveAddress(url: string, space: string): string {
  if (!SPACE_NAME.test(space)) throw new ChatError("invalid-space");
  let address: URL;
  try {
    address = new URL(url);
  } catch (cause) {
    throw new ChatError("invalid-url", cause);
  }
  if (!/^(https?|wss?):$/.test(address.protocol)) throw new ChatError("invalid-url");
  address.protocol = address.protocol.replace("http", "ws");
  return `${address.protocol}//${address.host}${address.pathname.replace(/\/+$/, "")}/api/v1/spaces/${space}/live`;
}

function checkedPoint(value: unknown): Point {
  const point = parsePoint(value);
  if (!point) throw new ChatError("invalid-position");
  return point;
}

interface PendingSend {
  resolve: (message: SpaceMessage) => void;
  reject: (error: ChatError) => void;
  timer: ReturnType<typeof setTimeout>;
}

class SpaceChat implements Chat {
  readonly debug: ChatDebug | undefined;
  /** Resolves after the first welcome, and rejects if the visit ends before it. */
  readonly joined: Promise<Chat>;
  status: ChatStatus = "reconnecting";
  hearing: readonly string[] = [];
  speaking: readonly string[] = [];
  private position: Point | null;
  private facing: number | undefined;
  private state: SpaceState | null = null;
  private readonly connection: Connection;
  private readonly session: VoiceSession;
  private readonly handlers = new Map<keyof ChatEvents, Set<(value: never) => void>>();
  private readonly pending = new Map<string, PendingSend>();
  private lastRef = 0;
  private readonly moved = throttle(() => {
    const { position, facing } = this;
    if (position) this.connection.send({ type: "move", position, ...(facing === undefined ? {} : { facing }) });
    this.peopleChanged();
  }, MOVE_MS);
  private readonly heard = throttle(() => this.session.update(), HEARING_MS);

  constructor(options: JoinOptions, parts: BrowserParts) {
    const { accessToken, ticket, position, signal, microphone = {}, debug = false } = options;
    this.position = position ? checkedPoint(position) : null;
    let resolve: (chat: Chat) => void = () => undefined;
    let reject: (error: ChatError | null) => void = () => undefined;
    this.joined = new Promise((onJoined, onFailed) => {
      resolve = onJoined;
      reject = onFailed;
    });
    const abort = (): void => this.connection.end(new ChatError("aborted", signal?.reason));
    this.connection = new Connection({ address: liveAddress(options.url, options.space), accessToken, ticket, position: () => this.position }, parts, {
      welcome: (frame) => {
        signal?.removeEventListener("abort", abort);
        this.welcomed(frame);
        resolve(this);
      },
      frame: (frame) => this.receive(frame),
      dropped: (over) => this.dropped(over),
      problem: (error) => this.problem(error),
      ended: (error) => {
        signal?.removeEventListener("abort", abort);
        this.ended(error);
        reject(error);
      },
    });
    this.session = new VoiceSession(
      { loadLiveKit: parts.loadLiveKit, getUserMedia: parts.getUserMedia, createGraph: () => new SpatialGraph(parts, debug) },
      {
        send: (frame) => this.connection.send(frame),
        connected: () => this.connection.connected,
        space: () => this.space,
        changed: (info) => this.emit("voice", info),
        hearing: (peerIds) => {
          this.hearing = peerIds;
          this.emit("hearing", peerIds);
        },
        speaking: (peerIds) => {
          this.speaking = peerIds;
          this.emit("speaking", peerIds);
        },
        problem: (error) => this.problem(error),
      },
      microphone,
    );
    if (debug) {
      this.debug = {
        levels: () => this.session.graph?.levels() ?? { left: -150, right: -150, total: -150 },
        targets: () => this.session.graph?.aims() ?? { listener: { x: 0, y: 0, z: 0 }, voices: [] },
        stats: () => this.session.stats(),
      };
    }
    if (signal?.aborted) abort();
    else {
      signal?.addEventListener("abort", abort);
      this.connection.start();
    }
  }

  get me(): Person {
    return this.space.me;
  }

  get people(): readonly Person[] {
    return this.space.people;
  }

  get messages(): readonly SpaceMessage[] {
    return this.space.messages;
  }

  get voice(): VoiceInfo {
    return this.session.state;
  }

  get distances(): Distances {
    return this.space.distances;
  }

  get maxLength(): number {
    return this.space.maxLength;
  }

  move(point: Point): void {
    const position = parsePoint(point);
    // A bad point is a fault of one frame of the app, and a throw here could stop its whole drawing loop.
    if (!position || this.status === "closed") return;
    this.position = position;
    this.space.move(this.position, this.facing);
    this.moved();
  }

  face(degrees: number | null): void {
    const facing = parseFacing(degrees);
    if ((facing === undefined && degrees !== null) || this.status === "closed") return;
    this.facing = facing;
    this.space.move(this.position, facing);
    this.moved();
  }

  joinVoice({ muted }: { muted?: boolean } = {}): Promise<void> {
    return this.session.join(muted);
  }

  unmute(): Promise<void> {
    return this.session.join(false);
  }

  mute(): void {
    this.session.setMuted(true);
  }

  leaveVoice(): void {
    this.session.leave();
  }

  level(peerId: string): number {
    return this.session.level(peerId);
  }

  async send(text: string, position?: Point): Promise<SpaceMessage> {
    const point = position && checkedPoint(position);
    // The service closes a socket for a frame that is far too long, so the page stops such a text itself.
    const trimmed = text.trim();
    const { length } = [...trimmed];
    if (length === 0 || length > this.maxLength) throw new ChatError("invalid-text");
    const ref = String(++this.lastRef);
    // The latest place may still wait for its turn, and the message starts from there.
    const from = point ?? this.position;
    if (!this.connection.send({ type: "say", text: trimmed, ref, ...(from ? { position: from } : {}) })) throw new ChatError("not-connected");
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => this.settle(ref)?.reject(new ChatError("no-reply")), REPLY_TIMEOUT_MS);
      this.pending.set(ref, { resolve, reject, timer });
    });
  }

  on<E extends keyof ChatEvents>(event: E, handler: (value: ChatEvents[E]) => void): () => void {
    const handlers = this.handlers.get(event) ?? new Set();
    this.handlers.set(event, handlers);
    handlers.add(handler);
    return () => handlers.delete(handler);
  }

  leave(): Promise<void> {
    this.connection.end(null);
    return Promise.resolve();
  }

  /** `joinSpace` hands out the chat after the first welcome, so the space exists by then. */
  private get space(): SpaceState {
    return this.state as SpaceState;
  }

  /** A handler can leave or change something, and that news then went out first. */
  private outdated(event: keyof ChatEvents, value: unknown): boolean {
    if (event === "error") return false;
    if (event === "status") return value !== this.status;
    if (this.status === "closed") return true;
    return event !== "message" && value !== this[event];
  }

  private emit<E extends keyof ChatEvents>(event: E, value: ChatEvents[E]): void {
    for (const handler of [...(this.handlers.get(event) ?? [])] as ((value: ChatEvents[E]) => void)[]) {
      if (this.outdated(event, value)) return;
      try {
        handler(value);
      } catch (error) {
        // A fault in the app's handler shows up in its console, and never stops the chat.
        queueMicrotask(() => {
          throw error;
        });
      }
    }
  }

  /** After a leave, the app hears of no more problems. */
  private problem(error: ChatError): void {
    if (this.status !== "closed") this.emit("error", error);
  }

  private setStatus(status: ChatStatus): void {
    // A closed visit stays closed.
    if (this.status === status || this.status === "closed") return;
    this.status = status;
    this.emit("status", status);
  }

  private peopleChanged(): void {
    this.emit("people", this.people);
    if (this.status !== "closed") this.heard();
  }

  private welcomed(frame: Extract<ServerFrame, { type: "welcome" }>): void {
    let missed: SpaceMessage[] = [];
    if (this.state) missed = this.state.enter(frame);
    else this.state = new SpaceState(frame, this.position);
    this.setStatus("connected");
    // The person may have moved since the join frame went out.
    if (this.status === "closed") return;
    if (this.position) this.moved();
    else this.peopleChanged();
    for (const message of missed) this.emit("message", message);
    this.session.welcomed(frame.voice);
  }

  private receive(frame: SpaceFrame): void {
    switch (frame.type) {
      case "joined":
      case "changed":
        this.space.put(frame.person);
        return this.peopleChanged();
      case "left":
        this.space.remove(frame.peerId);
        return this.peopleChanged();
      case "moved":
        this.space.shift(frame.moves);
        return this.peopleChanged();
      case "message":
        if (this.space.add(frame.message)) this.emit("message", frame.message);
        this.settle(frame.ref)?.resolve(frame.message);
        return;
      case "audio":
        return this.session.audio(frame.url, frame.token);
      case "refused": {
        const error = new ChatError(frame.code);
        const pending = this.settle(frame.ref);
        if (pending) pending.reject(error);
        else if (!this.session.refused(frame.code)) this.emit("error", error);
      }
    }
  }

  /** Takes a message off the list of those that wait for an answer. */
  private settle(ref: string | undefined): PendingSend | undefined {
    const pending = ref === undefined ? undefined : this.pending.get(ref);
    if (ref === undefined || !pending) return undefined;
    this.pending.delete(ref);
    clearTimeout(pending.timer);
    return pending;
  }

  private dropped(over: boolean): void {
    for (const ref of [...this.pending.keys()]) this.settle(ref)?.reject(new ChatError("connection-lost"));
    if (over) return;
    this.session.dropped();
    this.setStatus("reconnecting");
  }

  private ended(error: ChatError | null): void {
    this.session.leave();
    this.moved.cancel();
    this.heard.cancel();
    this.setStatus("closed");
    if (error) this.emit("error", error);
  }
}

/** Joins a space. Rejects with a `ChatError` when the service refuses, or stays out of reach. */
export async function join(options: JoinOptions, parts: BrowserParts): Promise<Chat> {
  return new SpaceChat(options, parts).joined;
}
