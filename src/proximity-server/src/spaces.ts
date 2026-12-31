/** The live spaces in memory: who is there, where, with what voice, and the recent messages (ADR-0102). */
import { randomUUID } from "node:crypto";
import type { Logger } from "pino";
import { CLOSE_CODES, CONTRACT_VERSION, type Author, type Person, type Point, type RefusedCode, type ServerFrame, type SpaceMessage, type VoiceState } from "proximity-model";
import { MAX_MESSAGE_BYTES, createMessageBudget, messageBytes, type Holder, type MessageBudget } from "./budget.ts";
import { MAX_CONNECTIONS, MAX_SPACES, createWindowCap } from "./limits.ts";
import { cleanText, createMessageIds, createMessageRing, type MessageRing } from "./messages.ts";
import { Refusal, type App, type Audio, type Caller, type Participant, type Spaces, type Tickets } from "./types.ts";
import { createVoice, type VoiceLine, type VoiceOptions } from "./voice.ts";

/** The way back to one page. Neither call throws, and `send` never ends the peer at once. */
export interface Link {
  send(frame: Buffer): void;
  close(code: number, reason: string): void;
}

/** One joined connection. Only this file changes it. */
export interface Peer {
  readonly app: App;
  readonly person: Person;
  readonly space: string;
}

/** Why a join fails, as the socket's close code and reason. */
export interface JoinRefusal {
  code: number;
  reason: string;
}

/** A join whose token check still runs. It notes who was removed in the meantime. */
export interface Attempt {
  readonly space: string;
  readonly removed: Set<string>;
}

export interface LiveSpaces extends Spaces {
  /** Starts to note removals for a join. The caller ends it with `settle`. */
  attempt(space: string): Attempt;
  settle(attempt: Attempt): void;
  /** Takes the ticket, adds the peer, and sends the welcome. A refused join uses up no ticket, unless the ticket was wrong. */
  join(attempt: Attempt, caller: Caller, link: Link, entry: { ticket?: string; position?: Point }): Peer | JoinRefusal;
  leave(peer: Peer): void;
  /** Sets the whole place, so a move without `facing` ends an earlier one. */
  move(peer: Peer, position: Point, facing?: number): void;
  setVoice(peer: Peer, state: VoiceState): RefusedCode | undefined;
  /** Sends a new audio token. */
  renewAudio(peer: Peer): RefusedCode | undefined;
  say(peer: Peer, text: string, ref: string, position?: Point): RefusedCode | undefined;
  /** Removes a participant from the audio, unless they have voice on. Gives whether it did. Rejects when LiveKit fails. */
  dropLeftover(participant: Participant): Promise<boolean>;
  /** Takes the voice place of a live peer away, and removes it from the audio. */
  endVoice(participant: Participant): void;
  /** How many bytes the messages of the app count now. */
  messageBytes(appId: string): number;
  /** Drops old messages, empty spaces, and old rate windows. A timer calls it. */
  sweep(): void;
  /** How many spaces the app holds now. */
  count(appId: string): number;
  /** Stops the timers. Resolves when the audio removals have ended. */
  close(): Promise<void>;
}

export interface SpacesOptions extends Omit<VoiceOptions, "audio"> {
  audio?: Audio;
  tickets: Tickets;
  logger: Logger;
  now?: () => number;
  /** The shortest time between two batches of moves in one space. */
  batchMs?: number;
  sweepMs?: number;
  maxSpaces?: number;
  maxConnections?: number;
  /** The bytes of messages in the whole service. */
  maxMessageBytes?: number;
  /** How many apps share those bytes. Each app has its own part, so none can push out the messages of another. */
  appCount?: number;
}

type Place = Pick<Person, "position" | "facing">;

/** A place without a facing has no such field, also in JSON. */
const placeOf = ({ position, facing }: Place): Place => ({ position, ...(facing === undefined ? {} : { facing }) });

interface LivePeer extends Peer {
  readonly link: Link;
  readonly line: VoiceLine | undefined;
  readonly room: Room;
  /** The place that the others last got. It trails the newest one by a batch at most. */
  shown: Place;
}

interface Room extends Holder {
  readonly app: App;
  readonly name: string;
  readonly peers: Map<string, LivePeer>;
  readonly messages: MessageRing;
  /** Peers that moved since the last batch. */
  readonly moved: Set<LivePeer>;
  batch: NodeJS.Timeout | undefined;
  lastBatch: number;
}

const encode = (frame: ServerFrame): Buffer => Buffer.from(JSON.stringify(frame));

/** Neither part can hold a slash before the first one, so two apps never share a key. */
const personKey = (app: App, userId: string) => `${app.id}/${userId}`;

export function createSpaces(options: SpacesOptions): LiveSpaces {
  const { audio, tickets, now = Date.now, batchMs = 50, sweepMs = 60_000 } = options;
  const { maxSpaces = MAX_SPACES, maxConnections = MAX_CONNECTIONS } = options;
  const { maxMessageBytes = MAX_MESSAGE_BYTES, appCount = 1 } = options;
  // Keyed by app first, so two apps with the same space name stay apart.
  const apps = new Map<string, Map<string, Room>>();
  const budgets = new Map<string, MessageBudget<Room>>();
  const connections = new Map<string, number>();
  const attempts = new Set<Attempt>();
  const rates = createWindowCap(now);
  const nextId = createMessageIds(now);
  const voice = audio && createVoice({ ...options, audio });

  const budgetOf = (appId: string) => {
    const budget = budgets.get(appId) ?? createMessageBudget<Room>(maxMessageBytes / appCount);
    budgets.set(appId, budget);
    return budget;
  };

  const find = (appId: string, space: string) => apps.get(appId)?.get(space);

  /** The space that stood empty longest. `rest` keeps the map in that order. */
  const spare = (app: App) => [...(apps.get(app.id)?.values() ?? [])].find((room) => room.peers.size === 0);

  /** Messages without people must not keep people out, so an empty space gives way to a new one. */
  const canOpen = (app: App) => (apps.get(app.id)?.size ?? 0) < maxSpaces || spare(app) !== undefined;

  const drop = (room: Room) => {
    clearTimeout(room.batch);
    room.messages.clear();
    apps.get(room.app.id)?.delete(room.name);
  };

  /** Moves a space without people to the end of the map. */
  const rest = (room: Room) => {
    const rooms = apps.get(room.app.id);
    if (room.peers.size > 0 || !rooms?.delete(room.name)) return;
    rooms.set(room.name, room);
  };

  const open = (app: App, name: string): Room => {
    const rooms = apps.get(app.id) ?? new Map<string, Room>();
    apps.set(app.id, rooms);
    const known = rooms.get(name);
    if (known) return known;
    const oldest = rooms.size >= maxSpaces ? spare(app) : undefined;
    if (oldest) drop(oldest);
    const peers = new Map<string, LivePeer>();
    const messages = createMessageRing(app.messages, nextId, now, budgetOf(app.id).count);
    const room: Room = {
      app,
      name,
      peers,
      messages,
      get empty() {
        return peers.size === 0;
      },
      oldest: messages.oldest,
      moved: new Set(),
      batch: undefined,
      lastBatch: -Infinity,
    };
    rooms.set(name, room);
    return room;
  };

  const dropIfEmpty = (room: Room) => {
    if (room.peers.size > 0 || room.messages.list().length > 0) return;
    drop(room);
  };

  const broadcast = (room: Room, frame: ServerFrame, except?: LivePeer) => {
    const others = [...room.peers.values()].filter((peer) => peer !== except);
    if (others.length === 0) return;
    const bytes = encode(frame);
    for (const peer of others) peer.link.send(bytes);
  };

  const sendMoves = (room: Room) => {
    room.batch = undefined;
    // Each mover may have gone, or sent its position with a voice change.
    if (room.moved.size === 0) return;
    room.lastBatch = performance.now();
    const movers = [...room.moved];
    room.moved.clear();
    const parts = movers.map((peer) => {
      peer.shown = placeOf(peer.person);
      return JSON.stringify({ peerId: peer.person.peerId, ...peer.shown });
    });
    const wrap = (moves: string[]) => Buffer.from(`{"type":"moved","moves":[${moves.join(",")}]}`);
    const all = wrap(parts);
    for (const peer of room.peers.values()) {
      const own = movers.indexOf(peer);
      // A mover doesn't get its own position back. The parts are text already, so its copy stays cheap.
      if (own < 0) peer.link.send(all);
      else if (parts.length > 1) peer.link.send(wrap(parts.filter((_, index) => index !== own)));
    }
  };

  /** Sends the whole person, so a move that still waits for a batch goes with it. */
  const sendChanged = (peer: LivePeer) => {
    peer.shown = placeOf(peer.person);
    peer.room.moved.delete(peer);
    broadcast(peer.room, { type: "changed", person: peer.person });
  };

  const isIn = (peer: LivePeer) => peer.room.peers.has(peer.person.peerId);

  const turnOff = (peer: LivePeer) => {
    peer.person.voice = "off";
    peer.line?.leave();
  };

  const askAudio = (peer: LivePeer, line: VoiceLine, url: string, onFail: () => void) => {
    line.grant(
      (token) => peer.link.send(encode({ type: "audio", url, token })),
      () => {
        onFail();
        peer.link.send(encode({ type: "refused", code: "audio-unavailable" }));
      },
    );
  };

  const allowMessage = (app: App, from: Author) =>
    rates.allow(`${from.kind}:${personKey(app, from.id)}`, app.messages.perWindow, app.messages.windowSeconds * 1000);

  /** Drops old messages until the new one fits. It runs before the new one goes in, so that one always stays. */
  const makeSpace = (app: App, from: Author, text: string) => {
    const budget = budgetOf(app.id);
    const bytes = messageBytes(from, text);
    while (budget.over(bytes)) {
      const room = budget.next();
      if (!room) return;
      room.messages.dropOldest();
      if (room.empty && room.oldest() === undefined) drop(room);
    }
  };

  const keep = (room: Room, from: Author, text: string, position: Point) => {
    const message = room.messages.add(from, text, position);
    budgetOf(room.app.id).queue(room);
    return message;
  };

  const leave = (peer: LivePeer) => {
    if (!isIn(peer)) return;
    const { room, person } = peer;
    room.peers.delete(person.peerId);
    room.moved.delete(peer);
    const key = personKey(room.app, person.userId);
    const left = (connections.get(key) ?? 1) - 1;
    if (left > 0) connections.set(key, left);
    else connections.delete(key);
    if (person.voice !== "off") turnOff(peer);
    broadcast(room, { type: "left", peerId: person.peerId });
    rest(room);
    dropIfEmpty(room);
    if (room.empty) budgetOf(room.app.id).queue(room);
  };

  const inVoice = (appId: string, space: string, peerId: string) =>
    (find(appId, space)?.peers.get(peerId)?.person.voice ?? "off") !== "off";

  const sweep = () => {
    rates.prune();
    for (const rooms of apps.values()) for (const room of rooms.values()) dropIfEmpty(room);
    for (const budget of budgets.values()) budget.prune();
  };
  const sweeper = setInterval(sweep, sweepMs);
  sweeper.unref();

  return {
    attempt(space) {
      const attempt = { space, removed: new Set<string>() };
      attempts.add(attempt);
      return attempt;
    },
    settle: (attempt) => void attempts.delete(attempt),

    join(attempt, { app, userId, name }, link, { ticket, position = null as Point | null }) {
      const key = personKey(app, userId);
      const noTicket = { code: CLOSE_CODES.refused, reason: "ticket" };
      if (attempt.removed.has(key)) return { code: CLOSE_CODES.refused, reason: "removed" };
      if (app.entry === "ticket" && ticket === undefined) return noTicket;
      const mine = connections.get(key) ?? 0;
      if (mine >= maxConnections) return { code: CLOSE_CODES.tooMany, reason: "connections" };
      const found = find(app.id, attempt.space);
      if (found && found.peers.size >= app.maxPeople) return { code: CLOSE_CODES.spaceFull, reason: "full" };
      if (!found && !canOpen(app)) return { code: CLOSE_CODES.tryLater, reason: "spaces" };
      // The ticket goes last, so a join that a cap refuses can use it again.
      if (app.entry === "ticket" && !tickets.take(app, attempt.space, userId, ticket ?? "")) return noTicket;

      const room = open(app, attempt.space);
      const person: Person = { peerId: randomUUID(), userId, name, position, voice: "off" };
      const line = voice?.line(app, room.name, person.peerId);
      const peer: LivePeer = { app, space: room.name, person, link, line, room, shown: { position } };
      connections.set(key, mine + 1);
      broadcast(room, { type: "joined", person });
      room.peers.set(person.peerId, peer);
      const welcome: ServerFrame = {
        type: "welcome",
        contract: CONTRACT_VERSION,
        peerId: person.peerId,
        userId,
        name,
        app: app.id,
        space: room.name,
        distances: app.distances,
        nearest: app.nearest,
        maxLength: app.messages.maxLength,
        voice: voice !== undefined,
        // A move that waits for a batch still comes, so the welcome holds what the others have now.
        people: [...room.peers.values()].map((other) => {
          const person = { ...other.person };
          delete person.facing;
          return Object.assign(person, other.shown);
        }),
        messages: room.messages.list(),
      };
      link.send(encode(welcome));
      return peer;
    },

    leave: (peer) => leave(peer as LivePeer),

    move(given, position, facing) {
      const peer = given as LivePeer;
      const { room, person } = peer;
      if (!isIn(peer)) return;
      person.position = position;
      if (facing === undefined) delete person.facing;
      else person.facing = facing;
      room.moved.add(peer);
      if (room.batch) return;
      room.batch = setTimeout(() => sendMoves(room), Math.max(0, room.lastBatch + batchMs - performance.now()));
      room.batch.unref();
    },

    setVoice(given, state) {
      const peer = given as LivePeer;
      const { room, person, line } = peer;
      const before = person.voice;
      if (state === before || !isIn(peer)) return undefined;
      if (state === "off") {
        turnOff(peer);
        sendChanged(peer);
        return undefined;
      }
      if (!line || !audio) return "no-voice";
      if (before === "off") {
        const speakers = [...room.peers.values()].filter((other) => other.person.voice !== "off");
        if (speakers.length >= room.app.maxVoice) return "voice-full";
      }
      person.voice = state;
      sendChanged(peer);
      if (before === "off") {
        askAudio(peer, line, audio.url, () => {
          // The voice frame failed as a whole, so the place goes back.
          turnOff(peer);
          sendChanged(peer);
        });
      }
      return undefined;
    },

    renewAudio(given) {
      const peer = given as LivePeer;
      if (!peer.line || !audio || peer.person.voice === "off") return "no-voice";
      askAudio(peer, peer.line, audio.url, () => undefined);
      return undefined;
    },

    say(given, text, ref, position) {
      const peer = given as LivePeer;
      const { room, person } = peer;
      const clean = cleanText(text, room.app.messages.maxLength);
      if (clean === undefined) return "invalid-text";
      const from = position ?? person.position;
      if (!from) return "no-position";
      const author: Author = { kind: "person", id: person.userId, name: person.name };
      if (!allowMessage(room.app, author)) return "rate-limited";
      makeSpace(room.app, author, clean);
      const message = keep(room, author, clean, from);
      peer.link.send(encode({ type: "message", message, ref }));
      broadcast(room, { type: "message", message }, peer);
      return undefined;
    },

    people: (app, space) => [...(find(app.id, space)?.peers.values() ?? [])].map(({ person }) => ({ ...person })),

    messages: (app, space, range) => find(app.id, space)?.messages.read(range) ?? [],

    post(app, space, from, text, position): SpaceMessage {
      const clean = cleanText(text, app.messages.maxLength);
      if (clean === undefined) throw new Refusal(400, "invalid-request");
      if (!find(app.id, space) && !canOpen(app)) throw new Refusal(429, "rate-limited");
      if (!allowMessage(app, from)) throw new Refusal(429, "rate-limited");
      makeSpace(app, from, clean);
      const room = open(app, space);
      const message = keep(room, from, clean, position);
      rest(room);
      broadcast(room, { type: "message", message });
      return message;
    },

    remove(app, space, userId) {
      tickets.void(app, space, userId);
      for (const attempt of attempts) if (attempt.space === space) attempt.removed.add(personKey(app, userId));
      const peers = [...(find(app.id, space)?.peers.values() ?? [])].filter(({ person }) => person.userId === userId);
      for (const peer of peers) {
        leave(peer);
        peer.link.close(CLOSE_CODES.refused, "removed");
      }
    },

    inVoice,

    async dropLeftover({ appId, space, peerId }) {
      if (!audio || inVoice(appId, space, peerId)) return false;
      // The line of a live peer keeps a new token behind this removal.
      const line = find(appId, space)?.peers.get(peerId)?.line;
      await (line ? line.dropLeftover() : audio.removeById(appId, space, peerId));
      return true;
    },

    endVoice({ appId, space, peerId }) {
      const peer = find(appId, space)?.peers.get(peerId);
      if (!peer) return;
      turnOff(peer);
      sendChanged(peer);
    },

    messageBytes: (appId) => budgetOf(appId).used(),
    sweep,
    count: (appId) => apps.get(appId)?.size ?? 0,

    async close() {
      clearInterval(sweeper);
      for (const rooms of apps.values()) for (const room of rooms.values()) clearTimeout(room.batch);
      await voice?.settled();
    },
  };
}
