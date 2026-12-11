/**
 * The hearing radius (ADR-0011). Both ends of a link measure between the same two
 * voice positions, so both reach the same decision about it.
 */
import type { Voice } from "board-model";
import type { BoardPoint } from "./spatial.ts";

/** A voice plays at full range gain up to this distance in world units. */
export const FADE_START = 1500;
/** A voice falls silent at this distance, and a new link opens only within it. */
export const HEARING_RADIUS = 2000;
/** An open link closes beyond this distance. The gap stops a link flapping at the edge. */
export const CLOSE_RADIUS = 2400;

/** Where a peer listens from: its cursor, else the position it publishes in voice, else nowhere. */
export function voicePosition(cursor: BoardPoint | null, voice: Voice | null): BoardPoint | null {
  return cursor ?? voice?.position ?? null;
}

/** Distance in world units, or `null` when either position is unknown. */
export function distanceBetween(a: BoardPoint | null, b: BoardPoint | null): number | null {
  return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : null;
}

/** 1 up to the fade start, then linear to 0 at the hearing radius. */
export function rangeGain(distance: number): number {
  if (distance <= FADE_START) return 1;
  if (distance >= HEARING_RADIUS) return 0;
  return (HEARING_RADIUS - distance) / (HEARING_RADIUS - FADE_START);
}

/** Whether a link should exist: open within the hearing radius, keep an open one within the close radius. */
export function keepLink(distance: number | null, linked: boolean): boolean {
  if (distance === null) return false;
  return distance <= (linked ? CLOSE_RADIUS : HEARING_RADIUS);
}
