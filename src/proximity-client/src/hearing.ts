import { distanceBetween, inRange, nearestInRange, type Distances, type Person } from "proximity-model";

export interface Hearing {
  /** The peers that this page plays, nearest first. */
  heard: string[];
  /** The peers that may receive this person's voice. */
  allowed: string[];
}

/** Decides who hears whom. It skips the person's own other tabs, which would echo. */
export function chooseHearing(me: Person, people: readonly Person[], open: ReadonlySet<string>, distances: Distances, nearest: number): Hearing {
  const others = people
    .filter((person) => person.voice !== "off" && person.userId !== me.userId)
    .map(({ peerId, position }) => ({ id: peerId, position }));
  return {
    heard: nearestInRange(me.position, others, open, distances, nearest),
    // The allowlist reaches out to `close`, so a listener who still plays the voice at the edge keeps it.
    allowed: others
      .filter(({ position }) => inRange(distanceBetween(me.position, position), true, distances))
      .map(({ id }) => id)
      .sort(),
  };
}
