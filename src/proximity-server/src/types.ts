/** The seams between the parts of the service (ADR-0102). Each part takes the others as these interfaces. */
import type { Author, Distances, Person, Point, SpaceMessage } from "proximity-model";

export interface MessageLimits {
  keep: number;
  hours: number;
  maxLength: number;
  perWindow: number;
  windowSeconds: number;
}

/** One entry of the list of apps, with its defaults filled in. */
export interface App {
  id: string;
  clientId: string;
  backendClientId?: string;
  origins: string[];
  entry: "ticket" | "open";
  distances: Distances;
  nearest: number;
  maxPeople: number;
  maxVoice: number;
  messages: MessageLimits;
}

/** Who a checked token belongs to. */
export interface Caller {
  app: App;
  role: "person" | "backend";
  userId: string;
  name: string;
  /** Milliseconds since the epoch. */
  expiresAt: number;
}

/** A refusal with a fixed code. HTTP sends the status, and the socket maps the code to a close code. */
// Node strips types without transforms, so the class uses no constructor parameter properties.
export class Refusal extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

/** Throws a Refusal: 401 `unauthorised`, 403 `unknown-app`, or 503 `auth-unavailable`. */
export type TokenCheck = (token: string | undefined) => Promise<Caller>;

export interface Tickets {
  /** Throws a Refusal 429 `rate-limited` past the cap of open tickets. */
  issue(app: App, space: string, userId: string): { ticket: string; expiresAt: string };
  /** True once for a ticket of this app, space, and person. The ticket is gone after any match of its value. */
  take(app: App, space: string, userId: string, ticket: string): boolean;
  /** Voids every open ticket of the person for the space. */
  void(app: App, space: string, userId: string): void;
}

export interface Audio {
  /** The address that browsers use. */
  url: string;
  /** Creates the room if needed, and gives a token for one peer. */
  token(app: App, space: string, peerId: string): Promise<string>;
  /** Removes the peer and revokes its tokens. A peer that isn't there counts as removed. */
  remove(app: App, space: string, peerId: string): Promise<void>;
  /** Checks a webhook. Throws a Refusal 401 for a bad signature. Gives the newcomer when someone joined, else undefined. */
  joined(rawBody: string, authorization: string | undefined): Promise<{ appId: string; space: string; peerId: string } | undefined>;
  /** Removes a participant that a webhook named. */
  removeById(appId: string, space: string, peerId: string): Promise<void>;
}

/** One participant in a room of the audio server. */
export interface Participant {
  appId: string;
  space: string;
  peerId: string;
  /** How many tracks it publishes. A webhook and a test may leave it out. */
  tracks?: number;
}

/** What the audio server holds now, for the sweep that clears leftovers. */
export interface AudioRooms {
  /** Everyone in the rooms of these apps. Leaves out a room that fails. Throws a Refusal 503 when no room can be listed. */
  participants(appIds: readonly string[]): Promise<Participant[]>;
}

/** The live spaces, as the HTTP routes see them. */
export interface Spaces {
  people(app: App, space: string): Person[];
  /** Oldest first. An unknown `after` gives every message that is left. */
  messages(app: App, space: string, options: { after?: string; limit: number }): SpaceMessage[];
  /** Checks the text and the rate, then keeps and sends the message. Throws a Refusal 400 `invalid-request` or 429 `rate-limited`. */
  post(app: App, space: string, from: Author, text: string, position: Point): SpaceMessage;
  /** Closes every socket of the person in the space, and ends their audio. */
  remove(app: App, space: string, userId: string): void;
  /** Whether this peer is connected with voice on. */
  inVoice(appId: string, space: string, peerId: string): boolean;
}
