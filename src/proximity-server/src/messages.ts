/** The recent messages of one space, held in memory only (ADR-0102). */
import { randomBytes } from "node:crypto";
import type { Author, Point, SpaceMessage } from "proximity-model";
import { messageBytes } from "./budget.ts";
import type { MessageLimits } from "./types.ts";

// Control characters but the line break, half pairs, and the characters that turn text around.
const FORBIDDEN = /[^\P{Cc}\n]|\p{Cs}|[\u202A-\u202E\u2066-\u2069]/u;
// A character that shows. A text of zero-width characters alone counts as blank.
const VISIBLE = /[^\s\p{Cf}\p{Default_Ignorable_Code_Point}]/u;

/** Counts without a list of the characters, which would be garbage for each message. */
function codePoints(text: string): number {
  let count = 0;
  for (let index = 0; index < text.length; index += text.codePointAt(index)! > 0xffff ? 2 : 1) count += 1;
  return count;
}

/** The most units of a raw text: four for each allowed character, and some room for spaces around a short one. */
const rawLimit = (maxLength: number) => 4 * maxLength + 100;

/** Returns the trimmed text, or `undefined` for one that no space takes. The length counts code points. */
export function cleanText(text: string, maxLength: number): string | undefined {
  if (text.length > rawLimit(maxLength)) return undefined;
  const clean = text.replaceAll("\r\n", "\n").trim();
  if (!VISIBLE.test(clean) || FORBIDDEN.test(clean)) return undefined;
  if (codePoints(clean) > maxLength) return undefined;
  // V8 keeps the whole raw text alive for a trimmed part of it, so the part gets memory of its own.
  return Buffer.from(clean).toString();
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
  /** The id of the oldest message, if any is left. */
  oldest: () => string | undefined;
  dropOldest(): void;
  clear(): void;
  /** The live messages, oldest first. */
  list(): SpaceMessage[];
  /** The next `limit` messages past `after`, oldest first. An unknown id starts from the oldest. */
  read(options: { after?: string; limit: number }): SpaceMessage[];
}

const HOUR_MS = 60 * 60 * 1000;

/** `count` hears of the bytes of each message that comes, and of each one that goes as a negative number. */
export function createMessageRing(
  limits: MessageLimits,
  nextId: () => string,
  now: () => number = Date.now,
  count: (bytes: number) => void = () => undefined,
): MessageRing {
  const kept: { at: number; bytes: number; message: SpaceMessage }[] = [];
  const dropOldest = () => count(-(kept.shift()?.bytes ?? 0));
  const list = () => {
    const oldest = now() - limits.hours * HOUR_MS;
    while (kept[0] && kept[0].at <= oldest) dropOldest();
    return kept.map(({ message }) => message);
  };
  return {
    add(from, text, position) {
      const at = now();
      const message = { id: nextId(), at: new Date(at).toISOString(), from, text, position };
      const bytes = messageBytes(from, text);
      kept.push({ at, bytes, message });
      count(bytes);
      if (kept.length > limits.keep) dropOldest();
      return message;
    },
    oldest: () => kept[0]?.message.id,
    dropOldest,
    clear() {
      while (kept.length > 0) dropOldest();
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
