/**
 * The distance rules of proximity chat (ADR-0100, ADR-0101). Every function is pure.
 * An app picks its own unit, such as a pixel or a metre, and passes its own distances.
 */

/** Largest absolute coordinate, and largest distance, in the app's units. */
export const POINT_LIMIT = 1e9;

export interface Point {
  x: number;
  y: number;
}

/** A place in the Web Audio scene. */
export interface AudioPoint {
  x: number;
  y: number;
  z: number;
}

/** The four distances of an app, in rising order. */
export interface Distances {
  /** Nearer than this, a voice plays at full volume. Beyond it, the volume falls with distance. */
  reference: number;
  /** From here, a voice also fades out, and reaches silence at `silence`. */
  fadeStart: number;
  /** A voice is silent here, and a new one opens only within it. */
  silence: number;
  /** An open voice closes beyond this. The gap after `silence` stops a voice flapping at the edge. */
  close: number;
}

/** Reading a field of text or a number gives `undefined`, so only `null` and `undefined` need a stand-in. */
const fields = (value: unknown): Record<string, unknown> => (value ?? {}) as Record<string, unknown>;

const isCoordinate = (value: unknown): value is number => Number.isFinite(value) && Math.abs(value as number) <= POINT_LIMIT;

/** Returns a clean copy, or `undefined` for a value that isn't two finite numbers within the limit. */
export function parsePoint(value: unknown): Point | undefined {
  const { x, y } = fields(value);
  return isCoordinate(x) && isCoordinate(y) ? { x, y } : undefined;
}

/** Returns a clean copy, or `undefined` for distances that are not positive, within the limit, and in order. */
export function parseDistances(value: unknown): Distances | undefined {
  const { reference, fadeStart, silence, close } = fields(value);
  if (!isCoordinate(reference) || !isCoordinate(fadeStart) || !isCoordinate(silence) || !isCoordinate(close)) return undefined;
  const ordered = reference > 0 && reference <= fadeStart && fadeStart < silence && silence <= close;
  return ordered ? { reference, fadeStart, silence, close } : undefined;
}

/** The distance in the app's units, or `null` when either point is unknown. */
export function distanceBetween(a: Point | null, b: Point | null): number | null {
  return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : null;
}

/** 1 up to the fade start, then linear to 0 at silence. */
export function rangeGain(distance: number, distances: Distances): number {
  if (distance <= distances.fadeStart) return 1;
  return Math.max(0, (distances.silence - distance) / (distances.silence - distances.fadeStart));
}

/** Brings an angle in degrees to at least 0 and under 360. Returns `undefined` for a value that is no finite number. */
export function parseFacing(value: unknown): number | undefined {
  return Number.isFinite(value) ? ((((value as number) % 360) + 360) % 360) : undefined;
}

/** The direction that a person looks in, as a unit vector on the page. */
export function facingVector(facing: number): Point {
  const angle = (facing * Math.PI) / 180;
  return { x: Math.sin(angle), y: -Math.cos(angle) };
}

/** The volume directly behind a speaker, about 3 dB down. It is a hint, and never makes a person hard to hear. */
const BEHIND_GAIN = 0.7;

/** 1 in front of the speaker, falling smoothly to `BEHIND_GAIN` behind. 1 all around for a speaker who faces nowhere. */
export function facingGain(speaker: Point, facing: number | undefined, listener: Point): number {
  const distance = Math.hypot(listener.x - speaker.x, listener.y - speaker.y);
  if (facing === undefined || distance === 0) return 1;
  const ahead = facingVector(facing);
  const cosine = (ahead.x * (listener.x - speaker.x) + ahead.y * (listener.y - speaker.y)) / distance;
  return BEHIND_GAIN + ((1 - BEHIND_GAIN) * (1 + cosine)) / 2;
}

/** Whether a voice should play: a new one opens within silence, and an open one stays up to close. */
export function inRange(distance: number | null, open: boolean, distances: Distances): boolean {
  return distance !== null && distance <= (open ? distances.close : distances.silence);
}

/** x maps to audio x and y to audio z, so a point higher on the page sounds ahead (ADR-0010). */
export function audioPosition(point: Point): AudioPoint {
  return { x: point.x, y: 0, z: point.y };
}
