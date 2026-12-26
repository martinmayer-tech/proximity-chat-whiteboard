import * as Y from "yjs";
import { NOTES_ROOT, assertNote, createNote, cutText, isNoteText, readNote, setNoteText, wellFormed } from "./notes.ts";
import type { Note } from "./notes.ts";

export const META_ROOT = "meta";
export const RETIRED_KEY = "retiredClocks";

const PLAIN_FIELDS = ["x", "y", "w", "h", "colour"] as const;

/** Copies the strings of a text and their primitive format marks. Embeds and nested marks stay behind (ADR-0088). */
function copyText(source: Y.Text, target: Y.Text): void {
  const delta: { insert: string; attributes: Record<string, unknown> }[] = [];
  for (const { insert, attributes } of source.toDelta() as { insert: unknown; attributes?: Record<string, unknown> }[]) {
    if (typeof insert !== "string") continue;
    const marks = Object.entries(attributes ?? {}).filter(([, mark]) => typeof mark !== "object");
    delta.push({ insert, attributes: Object.fromEntries(marks) });
  }
  target.applyDelta(delta);
}

/**
 * Copies the notes of `doc` into a fresh doc, without their overwrite history. The retired clocks
 * of `doc` and its state vector are stored under the meta root (ADR-0078). It copies only the known
 * fields, and drops a note that `readNote` refuses, because no client can render it (ADR-0088).
 */
export function rebuildBoard(doc: Y.Doc): Y.Doc {
  const next = new Y.Doc();
  next.transact(() => {
    const source = doc.getMap<Y.Map<unknown>>(NOTES_ROOT);
    const target = next.getMap<Y.Map<unknown>>(NOTES_ROOT);
    source.forEach((value, id) => {
      if (!(value instanceof Y.Map)) return;
      const note = readNote(id, value);
      if (!note) return;
      const copy = new Y.Map<unknown>();
      target.set(id, copy);
      for (const key of PLAIN_FIELDS) copy.set(key, note[key]);
      const text = new Y.Text();
      copy.set("text", text);
      // The copy reads the stored text, because `readNote` cuts a text past the limit.
      copyText(value.get("text") as Y.Text, text);
    });

    const clocks = retiredClocks(doc);
    for (const [client, clock] of Y.decodeStateVector(Y.encodeStateVector(doc))) {
      clocks.set(client, Math.max(clocks.get(client) ?? -1, clock));
    }
    next.getMap(META_ROOT).set(RETIRED_KEY, Y.encodeStateVector(clocks));
  });
  return next;
}

/**
 * The clocks retired by earlier rebuilds, per client. Empty when the board holds no record
 * (ADR-0078).
 */
export function retiredClocks(doc: Y.Doc): Map<number, number> {
  const value = doc.getMap(META_ROOT).get(RETIRED_KEY);
  if (value instanceof Uint8Array) {
    try {
      return new Map(Y.decodeStateVector(value));
    } catch {
      return new Map();
    }
  }
  return new Map();
}

/**
 * True when an update touches history a rebuild retired, or when it cannot be decoded. Such an
 * update must not be merged into a rebuilt board (ADR-0078).
 */
export function holdsRetired(update: Uint8Array, retired: Map<number, number>): boolean {
  let decoded: ReturnType<typeof Y.decodeUpdate>;
  try {
    decoded = Y.decodeUpdate(update);
  } catch {
    return true;
  }
  for (const struct of decoded.structs) {
    const r = retired.get(struct.id.client);
    if (r !== undefined && struct.id.clock < r) return true;
  }
  for (const [client, ranges] of decoded.ds.clients) {
    const r = retired.get(client);
    if (r !== undefined && ranges.some((item) => item.clock < r)) return true;
  }
  return false;
}

/** Byte size of a doc before and after a rebuild, and their ratio (ADR-0078). */
export function historyRatio(doc: Y.Doc): { stored: number; rebuilt: number; ratio: number } {
  const stored = Y.encodeStateAsUpdate(doc).length;
  const copy = rebuildBoard(doc);
  const rebuilt = Y.encodeStateAsUpdate(copy).length;
  copy.destroy();
  return { stored, rebuilt, ratio: stored / rebuilt };
}

/** The note with well-formed text, or undefined when `createNote` would refuse it (ADR-0088). */
function checkedNote(note: Note): Note | undefined {
  try {
    const checked = { ...note, text: wellFormed(note.text) };
    assertNote(checked);
    return checked;
  } catch {
    return undefined;
  }
}

/** Writes the fields of `note` that `map` lacks or differs on. Returns false when none do (ADR-0078). */
function repairNote(target: Y.Doc, map: Y.Map<unknown>, note: Note): boolean {
  // Only changed fields get written, so a reapply adds no needless tombstones.
  const keys = PLAIN_FIELDS.filter((key) => map.get(key) !== note[key]);
  const text = map.get("text");
  const sameText = isNoteText(text) && cutText(text.toJSON()) === note.text;
  if (keys.length === 0 && sameText) return false;
  target.transact(() => {
    for (const key of keys) map.set(key, note[key]);
    if (!isNoteText(text)) map.set("text", new Y.Text(note.text));
    else if (!sameText) setNoteText(target, note.id, note.text);
  });
  return true;
}

/**
 * Writes the notes of `local` that `target` lacks or differs on, and leaves the rest as they are.
 * It repairs a bad note on the board and skips a bad note in `local`, so neither stops the others.
 * Returns the number of notes written (ADR-0078, ADR-0088).
 */
export function reapplyNotes(target: Y.Doc, local: Note[]): number {
  const root = target.getMap<unknown>(NOTES_ROOT);
  let count = 0;
  for (const pending of local) {
    const note = checkedNote(pending);
    if (!note) continue;
    const map = root.get(note.id);
    if (map instanceof Y.Map) {
      if (repairNote(target, map, note)) count++;
      continue;
    }
    target.transact(() => {
      // An entry that is not a map can never render, so the pending note replaces it (ADR-0088).
      root.delete(note.id);
      createNote(target, note);
    });
    count++;
  }
  return count;
}
