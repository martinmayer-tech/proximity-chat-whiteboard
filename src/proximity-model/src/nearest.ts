import { distanceBetween, inRange, type Distances, type Point } from "./distances.ts";

/**
 * The ids of the nearest voices in range, nearest first (ADR-0102).
 * `open` holds the ids that play now. They stay up to `close`, so a voice at the edge doesn't flap.
 */
export function nearestInRange(
  self: Point | null,
  others: Iterable<{ id: string; position: Point | null }>,
  open: ReadonlySet<string>,
  distances: Distances,
  limit: number,
): string[] {
  const heard: { id: string; distance: number }[] = [];
  for (const { id, position } of others) {
    const distance = distanceBetween(self, position);
    if (distance !== null && inRange(distance, open.has(id), distances)) heard.push({ id, distance });
  }
  // The id settles a tie, so two equal distances don't swap places between calls.
  heard.sort((a, b) => a.distance - b.distance || (a.id < b.id ? -1 : 1));
  return heard.slice(0, limit).map(({ id }) => id);
}
