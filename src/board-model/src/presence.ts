/** Presence: the short-lived state of one person on a board, sent as Yjs awareness (ADR-0008). */

/** Largest presence state, in bytes of JSON, that sync-server relays. */
export const PRESENCE_MAX_BYTES = 1024;

/** Largest absolute world coordinate a cursor may hold. */
export const CURSOR_LIMIT = 1e9;

/** User colours. Each reads against the light board and white label text. */
export const USER_COLOURS: readonly string[] = [
  "#d62828",
  "#f77f00",
  "#b08900",
  "#2a9d8f",
  "#1d7a3a",
  "#0077b6",
  "#3a0ca3",
  "#7209b7",
  "#c2185b",
  "#6d4c41",
  "#455a64",
  "#00838f",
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

export interface Presence {
  user: PresenceUser;
  cursor: Cursor | null;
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
 * Builds the presence that peers see: the given user and colour, plus the cursor.
 * Drops every other field. Returns `undefined` for a malformed cursor.
 */
export function stampPresence(state: Record<string, unknown>, user: { id: string; name: string }): Presence | undefined {
  const cursor = "cursor" in state ? parseCursor(state.cursor) : null;
  if (cursor === undefined) return undefined;
  return { user: { id: user.id, name: user.name, colour: colourForUser(user.id) }, cursor };
}

/** Reads a relayed presence state. Returns `undefined` when it lacks a user or a valid cursor. */
export function readPresence(state: unknown): Presence | undefined {
  if (typeof state !== "object" || state === null) return undefined;
  const { user, cursor } = state as Record<string, unknown>;
  if (typeof user !== "object" || user === null) return undefined;
  const { id, name, colour } = user as Record<string, unknown>;
  if (typeof id !== "string" || typeof name !== "string" || typeof colour !== "string") return undefined;
  const parsed = parseCursor(cursor ?? null);
  if (parsed === undefined) return undefined;
  return { user: { id, name, colour }, cursor: parsed };
}
