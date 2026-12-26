import type { Note } from "board-model";
import { panBy, screenToWorld, worldToScreen } from "./camera.ts";
import type { Camera, Point } from "./camera.ts";

// Pure board view logic, apart from PixiJS and the DOM, so Vitest runs it in Node (ADR-0014).

export const GRID_SPACING = 32;
export const MIN_GRID_PIXELS = 12;
export const NOTE_PADDING = 8;
export const NOTE_FONT_SIZE = 14;
const WHEEL_STEP_DELTA = 100;
const MAX_WHEEL_STEPS = 3;
const LINE_DELTA_PIXELS = 33;
const DOM_DELTA_LINE = 1;
const DOM_DELTA_PAGE = 2;
const MAX_TEXT_RESOLUTION = 8;

export type Drag =
  | { kind: "pan"; pointerId: number; last: Point }
  | { kind: "note"; pointerId: number; id: string; offset: Point };

export type DragMove =
  | { kind: "pan"; camera: Camera; drag: Drag }
  | { kind: "note"; id: string; x: number; y: number };

export interface GridLayout {
  spacing: number;
  step: number;
  radius: number;
  first: Point;
}

export interface EditorBox {
  left: number;
  top: number;
  width: number;
  height: number;
  fontSize: number;
  padding: number;
}

export interface NoteDiff {
  added: string[];
  changed: string[];
  removed: string[];
}

/** The topmost note that holds the world point, edges included. Later notes draw on top. */
export function noteAt(notes: readonly Note[], world: Point): Note | undefined {
  for (let i = notes.length - 1; i >= 0; i--) {
    const note = notes[i];
    if (note && world.x >= note.x && world.x <= note.x + note.w && world.y >= note.y && world.y <= note.y + note.h) {
      return note;
    }
  }
  return undefined;
}

/** The id of the top note under a press on the screen, or null on empty board (ADR-0019). */
export function selectAt(notes: readonly Note[], camera: Camera, screen: Point): string | null {
  return noteAt(notes, screenToWorld(camera, screen))?.id ?? null;
}

export type SelectionAction = "delete" | "clear";

/** What a key on the board canvas does to the selected note. With no selection, no key acts. */
export function selectionKey(key: string, selected: string | null): SelectionAction | null {
  if (selected === null) return null;
  if (key === "Delete" || key === "Backspace") return "delete";
  if (key === "Escape") return "clear";
  return null;
}

/** A note drag when the pointer lands on a note, otherwise a pan drag. */
export function startDrag(notes: readonly Note[], camera: Camera, screen: Point, pointerId: number): Drag {
  const world = screenToWorld(camera, screen);
  const note = noteAt(notes, world);
  return note
    ? { kind: "note", pointerId, id: note.id, offset: { x: world.x - note.x, y: world.y - note.y } }
    : { kind: "pan", pointerId, last: screen };
}

/** The camera after a pan step, or the note's new corner after a note step. */
export function dragMove(drag: Drag, camera: Camera, screen: Point): DragMove {
  if (drag.kind === "pan") {
    return {
      kind: "pan",
      camera: panBy(camera, screen.x - drag.last.x, screen.y - drag.last.y),
      drag: { ...drag, last: screen },
    };
  }
  const world = screenToWorld(camera, screen);
  return { kind: "note", id: drag.id, x: world.x - drag.offset.x, y: world.y - drag.offset.y };
}

/** Note text resolution: the pixel ratio times the zoom, rounded up to a power of two, between the ratio and 8 (ADR-0060). */
export function textResolution(pixelRatio: number, zoom: number): number {
  const wanted = pixelRatio * Math.max(1, zoom);
  const stepped = 2 ** Math.ceil(Math.log2(wanted) - 1e-9);
  return Math.max(pixelRatio, Math.min(MAX_TEXT_RESOLUTION, stepped));
}

/** Zoom steps for a wheel event: one step per 100 pixels up, clamped to 3 either way. A page counts as the view height (ADR-0058). */
export function wheelSteps(deltaY: number, deltaMode: number, pageHeight = 800): number {
  const scale = deltaMode === DOM_DELTA_LINE ? LINE_DELTA_PIXELS : deltaMode === DOM_DELTA_PAGE ? pageHeight : 1;
  const steps = (-deltaY * scale) / WHEEL_STEP_DELTA;
  return Math.max(-MAX_WHEEL_STEPS, Math.min(MAX_WHEEL_STEPS, steps));
}

/** Dot grid in screen space for the visible part only, so the grid has no edge. */
export function gridLayout(camera: Camera): GridLayout {
  let spacing = GRID_SPACING;
  while (spacing * camera.zoom < MIN_GRID_PIXELS) spacing *= 2;
  const first = worldToScreen(camera, {
    x: Math.floor(camera.x / spacing) * spacing,
    y: Math.floor(camera.y / spacing) * spacing,
  });
  return { spacing, step: spacing * camera.zoom, radius: Math.min(2, Math.max(0.75, camera.zoom)), first };
}

/** Below this many screen pixels on a side, the delete button would cover too much of a note (ADR-0045). */
export const COMPACT_NOTE_PIXELS = 48;

/** True when the delete button belongs outside the note, so a press on the note never reaches it. */
export function deleteButtonOutside(box: Pick<EditorBox, "width" | "height">): boolean {
  return box.width < COMPACT_NOTE_PIXELS || box.height < COMPACT_NOTE_PIXELS;
}

/** Screen box of the text editor over a note. */
export function editorBox(camera: Camera, note: Pick<Note, "x" | "y" | "w" | "h">): EditorBox {
  const origin = worldToScreen(camera, note);
  return {
    left: origin.x,
    top: origin.y,
    width: note.w * camera.zoom,
    height: note.h * camera.zoom,
    fontSize: NOTE_FONT_SIZE * camera.zoom,
    padding: NOTE_PADDING * camera.zoom,
  };
}

/** True when two versions of a note draw the same picture, so a change is a move only (ADR-0088). */
export function sameLook(a: Note, b: Note): boolean {
  return a.w === b.w && a.h === b.h && a.text === b.text && a.colour === b.colour;
}

function sameNote(a: Note, b: Note): boolean {
  return a.x === b.x && a.y === b.y && sameLook(a, b);
}

/** Ids added, changed, and removed between two note lists, in list order. */
export function diffNotes(previous: readonly Note[], next: readonly Note[]): NoteDiff {
  const before = new Map(previous.map((note) => [note.id, note]));
  const after = new Set(next.map((note) => note.id));
  const diff: NoteDiff = { added: [], changed: [], removed: [] };
  for (const note of next) {
    const old = before.get(note.id);
    if (!old) diff.added.push(note.id);
    else if (!sameNote(old, note)) diff.changed.push(note.id);
  }
  for (const note of previous) if (!after.has(note.id)) diff.removed.push(note.id);
  return diff;
}
