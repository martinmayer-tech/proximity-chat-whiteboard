/** The recent messages of one space, held in memory only (ADR-0102). */
import { randomBytes } from "node:crypto";
import type { Author, Point, SpaceMessage } from "proximity-model";
import type { MessageLimits } from "./types.ts";

// Control characters but the line break, half pairs, and the characters that turn text around.
const FORBIDDEN = /[^\P{Cc}\n]|\p{Cs}|[\u202A-\u202E\u2066-\u2069]/u;
// A character that shows. A text of zero-width characters alone counts as blank.
const VISIBLE = /[^\s\p{Cf}\p{Default_Ignorable_Code_Point}]/u;

/** Returns the trimmed text, or `undefined` for one that no space takes. The length counts code points. */
export function cleanText(text: string, maxLength: number): string | undefined {
  const clean = text.replaceAll("\r\n", "\n").trim();
  if (!VISIBLE.test(clean) || FORBIDDEN.test(clean)) return undefined;
  return [...clean].length <= maxLength ? clean : undefined;
}

/**
 * Makes ids that sort by time as plain text: the time, a count within that time, then a random part.
 * The random part keeps ids apart after a restart, even if the clock stepped back.
 */
export function createMessageIds(now: () => number = Date.now): () => string {
  let time = 0;
  let count = 0;
  return () => {
    const current = now();
    if (current > time) {
      time = current;
      count = 0;
    } else {
      count += 1;
    }
    return time.toString(36).padStart(9, "0") + count.toString(36).padStart(5, "0") + randomBytes(5).toString("hex");
  };
}

export interface MessageRing {
  add(from: Author, text: string, position: Point): SpaceMessage;
  /** The live messages, oldest first. */
  list(): SpaceMessage[];
  /** The next `limit` messages past `after`, oldest first. An unknown id starts from the oldest. */
  read(options: { after?: string; limit: number }): SpaceMessage[];
}

const HOUR_MS = 60 * 60 * 1000;

export function createMessageRing(limits: MessageLimits, nextId: () => string, now: () => number = Date.now): MessageRing {
  let kept: { at: number; message: SpaceMessage }[] = [];
  const list = () => {
    const oldest = now() - limits.hours * HOUR_MS;
    kept = kept.filter(({ at }) => at > oldest);
    return kept.map(({ message }) => message);
  };
  return {
    add(from, text, position) {
      const at = now();
      const message = { id: nextId(), at: new Date(at).toISOString(), from, text, position };
      kept.push({ at, message });
      if (kept.length > limits.keep) kept.shift();
      return message;
    },
    list,
    read({ after, limit }) {
      const messages = list();
      // An unknown id gives -1, so the read starts at 0.
      const start = messages.findIndex(({ id }) => id === after) + 1;
      return messages.slice(start, start + limit);
    },
  };
}
