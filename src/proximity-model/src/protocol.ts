/**
 * The frames between a page and the proximity service (ADR-0102).
 * The service and the SDK share these types, so a change shows up in both.
 */
import type { Distances, Point } from "./distances.ts";

/** `off` means not in voice. `muted` still hears the others. */
export type VoiceState = "off" | "muted" | "live";

/** One connection of a person. A person with two tabs has two peers. */
export interface Person {
  peerId: string;
  userId: string;
  name: string;
  position: Point | null;
  /** Where the person faces, in degrees from 0 to 360. 0 is up the page, and 90 is right. Absent for a person who faces nowhere. */
  facing?: number;
  voice: VoiceState;
}

/** Where one peer is now. */
export interface Move {
  peerId: string;
  position: Point;
  facing?: number;
}

export interface Author {
  kind: "person" | "agent";
  id: string;
  name: string;
}

export interface SpaceMessage {
  id: string;
  /** An ISO 8601 time. */
  at: string;
  from: Author;
  text: string;
  position: Point;
}

export type ClientFrame =
  | { type: "join"; accessToken: string; ticket?: string; position?: Point }
  | { type: "token"; accessToken: string }
  /** The whole place of the person, so a move without `facing` ends an earlier one. */
  | { type: "move"; position: Point; facing?: number }
  | { type: "voice"; state: VoiceState }
  | { type: "audio" }
  | { type: "say"; text: string; ref: string; position?: Point }
  /** A page can't see the pings of the socket itself, so it asks for a `pong` to learn that its path is dead. */
  | { type: "ping" };

export type RefusedCode = "rate-limited" | "invalid-text" | "no-position" | "voice-full" | "no-voice" | "audio-unavailable";

export type ServerFrame =
  | {
      type: "welcome";
      /** The version of the contract that the service speaks. A service from before 1.0.0 sends none. */
      contract?: string;
      peerId: string;
      userId: string;
      name: string;
      app: string;
      space: string;
      distances: Distances;
      /** The most voices that one person hears at once. */
      nearest: number;
      /** The most characters in one message. */
      maxLength: number;
      /** Whether the service has audio. */
      voice: boolean;
      people: Person[];
      messages: SpaceMessage[];
    }
  | { type: "joined"; person: Person }
  | { type: "changed"; person: Person }
  | { type: "left"; peerId: string }
  | { type: "moved"; moves: Move[] }
  | { type: "message"; message: SpaceMessage; ref?: string }
  | { type: "audio"; url: string; token: string }
  | { type: "refused"; code: RefusedCode; ref?: string }
  | { type: "pong" };

/** Why the service closed a socket. */
export const CLOSE_CODES = {
  badFrame: 4400,
  badToken: 4401,
  refused: 4403,
  joinTimeout: 4408,
  spaceFull: 4409,
  tooMany: 4429,
  restart: 1012,
  tryLater: 1013,
} as const;
