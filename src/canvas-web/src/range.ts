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

/** The most voice links one browser holds (ADR-0015). A group of up to 9 links fully. */
export const MAX_VOICE_LINKS = 8;

/** Each index takes 12 bits of a sort key, so a pairing reads at most 4096 clients. */
const INDEX_BITS = 4096;

/**
 * The partners of `own` when every client within the close radius pairs up, nearest pair first,
 * while both ends have room under the cap. Ties fall to the lower ids. Every browser reads the
 * same positions, so each one builds the same pairing, and no client with a free peer in range
 * stays unlinked.
 */
function capPartners(own: number, positions: ReadonlyMap<number, BoardPoint | null>, cap: number): Set<number> {
  const ids = [...positions.keys()].sort((a, b) => a - b).slice(0, INDEX_BITS);
  const points = ids.map((id) => positions.get(id) ?? null);
  const limit = CLOSE_RADIUS * CLOSE_RADIUS;
  // Key: the squared distance in whole units, then the lower index, then the higher index.
  const keys: number[] = [];
  for (let i = 0; i < ids.length; i++) {
    const a = points[i];
    if (!a) continue;
    for (let j = i + 1; j < ids.length; j++) {
      const b = points[j];
      if (!b) continue;
      const square = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
      if (square <= limit) keys.push(Math.round(square) * INDEX_BITS * INDEX_BITS + i * INDEX_BITS + j);
    }
  }
  const sorted = Float64Array.from(keys).sort();
  const counts = new Uint16Array(ids.length);
  const ownIndex = ids.indexOf(own);
  const partners = new Set<number>();
  for (const key of sorted) {
    const j = key % INDEX_BITS;
    const i = Math.floor(key / INDEX_BITS) % INDEX_BITS;
    if (counts[i]! >= cap || counts[j]! >= cap) continue;
    counts[i]! += 1;
    counts[j]! += 1;
    if (i === ownIndex) partners.add(ids[j]!);
    else if (j === ownIndex) partners.add(ids[i]!);
  }
  return partners;
}

/**
 * The peers to link: a capped pairing of everyone in range, nearest pairs first. Every browser
 * reads the same positions, so both ends of a pair reach the same answer (ADR-0015, ADR-0067).
 */
export function meshLinks(
  own: number,
  positions: ReadonlyMap<number, BoardPoint | null>,
  linked: ReadonlySet<number>,
  cap: number = MAX_VOICE_LINKS,
): Set<number> {
  const ownPosition = positions.get(own) ?? null;
  const links = new Set<number>();
  for (const peer of capPartners(own, positions, cap)) {
    if (keepLink(distanceBetween(ownPosition, positions.get(peer) ?? null), linked.has(peer))) links.add(peer);
  }
  return links;
}
