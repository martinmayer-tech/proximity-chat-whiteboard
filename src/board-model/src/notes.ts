import * as Y from "yjs";

export const NOTES_ROOT = "notes";
export const DEFAULT_WIDTH = 200;
export const DEFAULT_HEIGHT = 120;
export const DEFAULT_COLOUR = "#ffe58a";
export const MIN_SIZE = 40;
export const MAX_SIZE = 2000;
export const MAX_TEXT_LENGTH = 2000;

const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const COLOUR_PATTERN = /^#[0-9a-f]{6}$/;
const ID_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-";
const ID_LENGTH = 21;

export class BoardModelError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BoardModelError";
  }
}

export interface Note {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
  colour: string;
}

export interface NewNote {
  x: number;
  y: number;
  w?: number;
  h?: number;
  text?: string;
  colour?: string;
  id?: string;
}

function notesRoot(doc: Y.Doc): Y.Map<Y.Map<unknown>> {
  return doc.getMap<Y.Map<unknown>>(NOTES_ROOT);
}

function generateId(): string {
  const bytes = new Uint8Array(ID_LENGTH);
  globalThis.crypto.getRandomValues(bytes);
  let id = "";
  for (const byte of bytes) {
    id += ID_ALPHABET.charAt(byte % ID_ALPHABET.length);
  }
  return id;
}

function isSize(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= MIN_SIZE && value <= MAX_SIZE;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function assertPosition(x: number, y: number): void {
  if (!isFiniteNumber(x) || !isFiniteNumber(y)) {
    throw new BoardModelError("x and y must be finite numbers");
  }
}

function assertText(text: string): void {
  if (text.length > MAX_TEXT_LENGTH) {
    throw new BoardModelError(`text exceeds ${MAX_TEXT_LENGTH} characters`);
  }
}

function getNote(doc: Y.Doc, id: string): Y.Map<unknown> {
  const note = notesRoot(doc).get(id);
  if (!(note instanceof Y.Map)) {
    throw new BoardModelError(`note not found: ${id}`);
  }
  return note;
}

export function createNote(doc: Y.Doc, input: NewNote): string {
  const w = input.w ?? DEFAULT_WIDTH;
  const h = input.h ?? DEFAULT_HEIGHT;
  const text = input.text ?? "";
  const colour = input.colour ?? DEFAULT_COLOUR;
  const id = input.id ?? generateId();

  assertPosition(input.x, input.y);
  if (!isSize(w) || !isSize(h)) {
    throw new BoardModelError(`w and h must be finite numbers from ${MIN_SIZE} to ${MAX_SIZE}`);
  }
  assertText(text);
  if (!COLOUR_PATTERN.test(colour)) {
    throw new BoardModelError("colour must match ^#[0-9a-f]{6}$");
  }
  if (!ID_PATTERN.test(id)) {
    throw new BoardModelError("id must be 1 to 64 characters of A-Z a-z 0-9 _ -");
  }
  if (notesRoot(doc).has(id)) {
    throw new BoardModelError(`note already exists: ${id}`);
  }

  doc.transact(() => {
    const note = new Y.Map<unknown>();
    note.set("x", input.x);
    note.set("y", input.y);
    note.set("w", w);
    note.set("h", h);
    note.set("colour", colour);
    note.set("text", new Y.Text(text));
    notesRoot(doc).set(id, note);
  });
  return id;
}

export function moveNote(doc: Y.Doc, id: string, x: number, y: number): void {
  assertPosition(x, y);
  const note = getNote(doc, id);
  doc.transact(() => {
    note.set("x", x);
    note.set("y", y);
  });
}

export function setNoteText(doc: Y.Doc, id: string, text: string): void {
  assertText(text);
  const note = getNote(doc, id);
  const current = note.get("text");
  if (!(current instanceof Y.Text)) {
    throw new BoardModelError(`note has no text field: ${id}`);
  }
  // Apply only the changed middle part, so concurrent edits on other parts merge.
  const old = current.toString();
  let start = 0;
  while (start < old.length && start < text.length && old[start] === text[start]) start++;
  let oldEnd = old.length;
  let newEnd = text.length;
  while (oldEnd > start && newEnd > start && old[oldEnd - 1] === text[newEnd - 1]) {
    oldEnd--;
    newEnd--;
  }
  if (oldEnd === start && newEnd === start) return;
  doc.transact(() => {
    if (oldEnd > start) current.delete(start, oldEnd - start);
    if (newEnd > start) current.insert(start, text.slice(start, newEnd));
  });
}

/**
 * Removes a note from the board (ADR-0019). Returns false when no note has the id,
 * for example because another person deleted it first. Then it writes nothing.
 */
export function deleteNote(doc: Y.Doc, id: string): boolean {
  const root = notesRoot(doc);
  if (!root.has(id)) return false;
  doc.transact(() => root.delete(id));
  return true;
}

function readNote(id: string, note: Y.Map<unknown>): Note | undefined {
  const x = note.get("x");
  const y = note.get("y");
  const w = note.get("w");
  const h = note.get("h");
  const colour = note.get("colour");
  const text = note.get("text");
  if (!ID_PATTERN.test(id)) return undefined;
  if (!isFiniteNumber(x) || !isFiniteNumber(y)) return undefined;
  if (!isSize(w) || !isSize(h)) return undefined;
  if (typeof colour !== "string" || !COLOUR_PATTERN.test(colour)) return undefined;
  if (!(text instanceof Y.Text)) return undefined;
  // Concurrent edits can merge past the limit, so the reader cuts the text.
  return { id, x, y, w, h, text: text.toString().slice(0, MAX_TEXT_LENGTH), colour };
}

export function listNotes(doc: Y.Doc): Note[] {
  const notes: Note[] = [];
  notesRoot(doc).forEach((value, id) => {
    if (!(value instanceof Y.Map)) return;
    const note = readNote(id, value);
    if (note) notes.push(note);
  });
  return notes.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
