import * as Y from "yjs";
import { NOTES_ROOT, createNote, listNotes, setNoteText } from "./notes.ts";
import type { Note } from "./notes.ts";

export const META_ROOT = "meta";
export const RETIRED_KEY = "retiredClocks";

/**
 * Copies the notes of `doc` into a fresh doc, without their overwrite history. The retired clocks
 * of `doc` and its state vector are stored under the meta root (ADR-0078).
 */
export function rebuildBoard(doc: Y.Doc): Y.Doc {
  const next = new Y.Doc();
  next.transact(() => {
    const source = doc.getMap<Y.Map<unknown>>(NOTES_ROOT);
    const target = next.getMap<Y.Map<unknown>>(NOTES_ROOT);
    source.forEach((value, id) => {
      if (!(value instanceof Y.Map)) return;
      const copy = new Y.Map<unknown>();
      target.set(id, copy);
      value.forEach((entry, key) => {
        if (entry instanceof Y.Text) {
          const text = new Y.Text();
          copy.set(key, text);
          text.applyDelta(entry.toDelta() as unknown[]);
        } else {
          copy.set(key, entry);
        }
      });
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

/**
 * Writes the notes of `local` that `target` lacks or differs on, and leaves the rest as they are.
 * Returns the number of notes written (ADR-0078).
 */
export function reapplyNotes(target: Y.Doc, local: Note[]): number {
  const current = new Map(listNotes(target).map((note) => [note.id, note] as const));
  const root = target.getMap<Y.Map<unknown>>(NOTES_ROOT);
  let count = 0;
  for (const note of local) {
    const existing = current.get(note.id);
    if (!existing) {
      createNote(target, { id: note.id, x: note.x, y: note.y, w: note.w, h: note.h, text: note.text, colour: note.colour });
      count++;
      continue;
    }
    const changed =
      existing.x !== note.x ||
      existing.y !== note.y ||
      existing.w !== note.w ||
      existing.h !== note.h ||
      existing.colour !== note.colour ||
      existing.text !== note.text;
    if (!changed) continue;
    const map = root.get(note.id);
    if (!(map instanceof Y.Map)) continue;
    // Only changed fields get written, so a reapply adds no needless tombstones.
    target.transact(() => {
      for (const key of ["x", "y", "w", "h", "colour"] as const) {
        if (existing[key] !== note[key]) map.set(key, note[key]);
      }
    });
    if (existing.text !== note.text) setNoteText(target, note.id, note.text);
    count++;
  }
  return count;
}
