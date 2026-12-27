/** Presence: the short-lived state of one person on a board, sent as Yjs awareness (ADR-0008). */

/** Largest presence state, in bytes of JSON, that sync-server relays. */
export const PRESENCE_MAX_BYTES = 1024;

/** Largest absolute world coordinate a cursor or note may hold (ADR-0084). */
export const POSITION_LIMIT = 1e9;

/** Largest absolute world coordinate a cursor may hold. */
export const CURSOR_LIMIT = POSITION_LIMIT;

/** Longest presence name that peers see. A longer name gets cut (ADR-0084). */
export const MAX_NAME_LENGTH = 64;

/** Longest presence user id. A longer id gives no presence (ADR-0084). */
export const MAX_ID_LENGTH = 128;

/** User colours. White label text on each has a contrast ratio of at least 4.5. */
export const USER_COLOURS: readonly string[] = [
  "#d62828",
  "#a05a00",
  "#8a6d00",
  "#1f7a70",
  "#1d7a3a",
  "#0077b6",
  "#3a0ca3",
  "#7209b7",
  "#c2185b",
  "#6d4c41",
  "#455a64",
  "#007c8a",
];

export interface Cursor {
  x: number;
  y: number;
}

export interface PresenceUser {
  id: string;
  name: string;
  colour: string;
}

/**
 * Voice state of a person in voice. `null` means out of voice (ADR-0009).
 * `position` is where the person listens from while their cursor is null (ADR-0011).
 */
export interface Voice {
  muted: boolean;
  position?: Cursor;
}

export interface Presence {
  user: PresenceUser;
  cursor: Cursor | null;
  voice: Voice | null;
}

function isCoordinate(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && Math.abs(value) <= CURSOR_LIMIT;
}

/** Returns the cursor, `null` for no cursor, or `undefined` for a malformed value. */
export function parseCursor(value: unknown): Cursor | null | undefined {
  if (value === null) return null;
  if (typeof value !== "object" || Array.isArray(value)) return undefined;
  const { x, y } = value as Record<string, unknown>;
  return isCoordinate(x) && isCoordinate(y) ? { x, y } : undefined;
}

/** Returns the voice state, `null` for out of voice, or `undefined` for a malformed value. */
export function parseVoice(value: unknown): Voice | null | undefined {
  if (value === null || value === undefined) return null;
  if (typeof value !== "object" || Array.isArray(value)) return undefined;
  const { muted, position } = value as Record<string, unknown>;
  if (typeof muted !== "boolean") return undefined;
  if (position === undefined) return { muted };
  const parsed = parseCursor(position);
  return parsed ? { muted, position: parsed } : undefined;
}

/** Cuts a name to the limit and drops a trailing surrogate half. */
// Visible text only, as for agent token names (ADR-0052). A name cannot reorder or hide its letters (ADR-0091).
const HIDDEN_CHARACTERS = /[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}]/gu;

function cutName(name: string): string {
  return name.replace(HIDDEN_CHARACTERS, "").slice(0, MAX_NAME_LENGTH).replace(/[\uD800-\uDBFF]$/, "");
}

/** Picks a stable colour for a user id with a 32-bit FNV-1a hash. */
export function colourForUser(id: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return USER_COLOURS[hash % USER_COLOURS.length] as string;
}

/**
 * Builds the presence that peers see: the given user and colour, plus the cursor and voice.
 * Drops every other field. Returns `undefined` for a state that isn't a plain object, or a malformed cursor or voice.
 */
export function stampPresence(input: unknown, user: { id: string; name: string }): Presence | undefined {
  // A client may send any JSON value as its state. Only a plain object can carry presence.
  if (typeof input !== "object" || input === null || Array.isArray(input)) return undefined;
  const state = input as Record<string, unknown>;
  const cursor = "cursor" in state ? parseCursor(state.cursor) : null;
  const voice = parseVoice(state.voice);
  if (cursor === undefined || voice === undefined || user.id.length > MAX_ID_LENGTH) return undefined;
  return { user: { id: user.id, name: cutName(user.name), colour: colourForUser(user.id) }, cursor, voice };
}

/** Reads a relayed presence state. Returns `undefined` when it lacks a user, a listed colour, or a valid cursor. */
export function readPresence(state: unknown): Presence | undefined {
  if (typeof state !== "object" || state === null) return undefined;
  const { user, cursor, voice } = state as Record<string, unknown>;
  if (typeof user !== "object" || user === null) return undefined;
  const { id, name, colour } = user as Record<string, unknown>;
  if (typeof id !== "string" || typeof name !== "string" || typeof colour !== "string") return undefined;
  if (id.length > MAX_ID_LENGTH) return undefined;
  // Only listed colours reach drawing code (ADR-0051).
  if (!USER_COLOURS.includes(colour)) return undefined;
  const parsed = parseCursor(cursor ?? null);
  const parsedVoice = parseVoice(voice);
  if (parsed === undefined || parsedVoice === undefined) return undefined;
  return { user: { id, name: cutName(name), colour }, cursor: parsed, voice: parsedVoice };
}
