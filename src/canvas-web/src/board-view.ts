import { Application, Container, Graphics, Text } from "pixi.js";
import { BoardModelError, createNote, listNotes, moveNote, setNoteText } from "board-model";
import type { Note } from "board-model";
import * as Y from "yjs";
import { panBy, screenToWorld, worldToScreen, zoomAt } from "./camera.ts";
import type { Camera, Point } from "./camera.ts";

const GRID_SPACING = 32;
const MIN_GRID_PIXELS = 12;
const NOTE_RADIUS = 8;
const NOTE_PADDING = 8;
const NOTE_FONT_SIZE = 14;
const MAX_NOTE_TEXT = 2000;
const WHEEL_STEP_DELTA = 100;
const MAX_WHEEL_STEPS = 3;

/** Runs a board-model write and drops its validation error, since the model rejects bad input. */
function tryWrite(write: () => void): void {
  try {
    write();
  } catch (error) {
    if (!(error instanceof BoardModelError)) throw error;
  }
}

type Drag =
  | { kind: "pan"; pointerId: number; last: Point }
  | { kind: "note"; pointerId: number; id: string; offset: Point };

interface Editor {
  id: string;
  element: HTMLTextAreaElement;
}

/** PixiJS board view. Reads Notes from the Y.Doc and writes them only through board-model. */
export class BoardView {
  private camera: Camera = { x: 0, y: 0, zoom: 1 };
  private notes: Note[] = [];
  private drag: Drag | null = null;
  private editor: Editor | null = null;
  private readonly grid = new Graphics();
  private readonly world = new Container();
  /** Receives the pointer's world point on each move, and `null` when it leaves the canvas. */
  onPointerWorld: ((world: Point | null) => void) | undefined;
  /** Runs after each camera change. */
  onCameraChange: (() => void) | undefined;
  private readonly onDocUpdate = () => this.refreshNotes();
  private readonly onResize = () => {
    this.drawGrid();
    this.positionEditor();
  };

  private constructor(
    private readonly app: Application,
    private readonly doc: Y.Doc,
    private readonly overlay: HTMLElement,
    private readonly onNotesChange: (notes: Note[]) => void,
  ) {}

  static async create(
    host: HTMLElement,
    overlay: HTMLElement,
    doc: Y.Doc,
    onNotesChange: (notes: Note[]) => void,
  ): Promise<BoardView> {
    const app = new Application();
    await app.init({
      resizeTo: host,
      background: 0xf7f7f4,
      antialias: true,
      autoDensity: true,
      resolution: window.devicePixelRatio || 1,
      preference: "webgl",
    });
    const view = new BoardView(app, doc, overlay, onNotesChange);
    view.mount(host);
    return view;
  }

  get currentCamera(): Camera {
    return this.camera;
  }

  destroy(): void {
    this.closeEditor(false);
    this.doc.off("update", this.onDocUpdate);
    this.app.renderer.off("resize", this.onResize);
    this.app.destroy(true, { children: true });
  }

  private mount(host: HTMLElement): void {
    const canvas = this.app.canvas;
    canvas.dataset["testid"] = "board-canvas";
    host.prepend(canvas);
    this.app.stage.addChild(this.grid, this.world);

    canvas.addEventListener("pointerdown", (e) => this.onPointerDown(e));
    canvas.addEventListener("pointermove", (e) => this.onPointerMove(e));
    canvas.addEventListener("pointerup", (e) => this.onPointerUp(e));
    canvas.addEventListener("pointercancel", (e) => this.onPointerUp(e));
    canvas.addEventListener("pointerleave", () => this.onPointerWorld?.(null));
    canvas.addEventListener("dblclick", (e) => this.onDoubleClick(e));
    canvas.addEventListener("wheel", (e) => this.onWheel(e), { passive: false });
    // The renderer fires resize after it applies the new size, so the grid reads the new screen.
    this.app.renderer.on("resize", this.onResize);
    this.doc.on("update", this.onDocUpdate);

    this.applyCamera();
    this.refreshNotes();
  }

  private screenPoint(e: MouseEvent): Point {
    const rect = this.app.canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  private noteAt(world: Point): Note | undefined {
    for (let i = this.notes.length - 1; i >= 0; i--) {
      const note = this.notes[i];
      if (note && world.x >= note.x && world.x <= note.x + note.w && world.y >= note.y && world.y <= note.y + note.h) {
        return note;
      }
    }
    return undefined;
  }

  private onPointerDown(e: PointerEvent): void {
    if (e.button !== 0 || this.drag) return;
    const screen = this.screenPoint(e);
    const world = screenToWorld(this.camera, screen);
    const note = this.noteAt(world);
    this.drag = note
      ? { kind: "note", pointerId: e.pointerId, id: note.id, offset: { x: world.x - note.x, y: world.y - note.y } }
      : { kind: "pan", pointerId: e.pointerId, last: screen };
    this.app.canvas.setPointerCapture(e.pointerId);
  }

  private onPointerMove(e: PointerEvent): void {
    this.onPointerWorld?.(screenToWorld(this.camera, this.screenPoint(e)));
    if (!this.drag || this.drag.pointerId !== e.pointerId) return;
    const screen = this.screenPoint(e);
    if (this.drag.kind === "pan") {
      this.camera = panBy(this.camera, screen.x - this.drag.last.x, screen.y - this.drag.last.y);
      this.drag.last = screen;
      this.applyCamera();
      return;
    }
    const world = screenToWorld(this.camera, screen);
    const { id, offset } = this.drag;
    tryWrite(() => moveNote(this.doc, id, world.x - offset.x, world.y - offset.y));
  }

  private onPointerUp(e: PointerEvent): void {
    if (this.drag?.pointerId !== e.pointerId) return;
    this.drag = null;
    if (this.app.canvas.hasPointerCapture(e.pointerId)) this.app.canvas.releasePointerCapture(e.pointerId);
  }

  private onDoubleClick(e: MouseEvent): void {
    const world = screenToWorld(this.camera, this.screenPoint(e));
    const existing = this.noteAt(world);
    if (existing) {
      this.openEditor(existing.id);
      return;
    }
    tryWrite(() => this.openEditor(createNote(this.doc, { x: world.x, y: world.y })));
  }

  private onWheel(e: WheelEvent): void {
    e.preventDefault();
    const lineScale = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 33 : 1;
    const steps = Math.max(-MAX_WHEEL_STEPS, Math.min(MAX_WHEEL_STEPS, (-e.deltaY * lineScale) / WHEEL_STEP_DELTA));
    this.camera = zoomAt(this.camera, this.screenPoint(e), steps);
    this.applyCamera();
  }

  private applyCamera(): void {
    this.world.scale.set(this.camera.zoom);
    this.world.position.set(-this.camera.x * this.camera.zoom, -this.camera.y * this.camera.zoom);
    this.drawGrid();
    this.positionEditor();
    this.onCameraChange?.();
  }

  /** Draws dots in screen space for the visible part only, so the grid has no edge. */
  private drawGrid(): void {
    let spacing = GRID_SPACING;
    while (spacing * this.camera.zoom < MIN_GRID_PIXELS) spacing *= 2;
    const { width, height } = this.app.screen;
    const first = worldToScreen(this.camera, {
      x: Math.floor(this.camera.x / spacing) * spacing,
      y: Math.floor(this.camera.y / spacing) * spacing,
    });
    const step = spacing * this.camera.zoom;
    const radius = Math.min(2, Math.max(0.75, this.camera.zoom));
    this.grid.clear();
    for (let x = first.x; x < width; x += step) {
      for (let y = first.y; y < height; y += step) {
        this.grid.circle(x, y, radius);
      }
    }
    this.grid.fill(0xc4c4bc);
  }

  private refreshNotes(): void {
    this.notes = listNotes(this.doc);
    for (const child of this.world.removeChildren()) child.destroy({ children: true });
    for (const note of this.notes) this.world.addChild(this.drawNote(note));
    if (this.editor && !this.notes.some((n) => n.id === this.editor?.id)) this.closeEditor(false);
    this.positionEditor();
    this.onNotesChange(this.notes);
  }

  private drawNote(note: Note): Container {
    const container = new Container({ x: note.x, y: note.y });
    const body = new Graphics().roundRect(0, 0, note.w, note.h, NOTE_RADIUS).fill(note.colour);
    const text = new Text({
      text: note.text,
      style: {
        fontSize: NOTE_FONT_SIZE,
        fontFamily: "system-ui, sans-serif",
        fill: 0x222222,
        wordWrap: true,
        breakWords: true,
        wordWrapWidth: note.w - 2 * NOTE_PADDING,
      },
      x: NOTE_PADDING,
      y: NOTE_PADDING,
    });
    container.addChild(body, text);
    return container;
  }

  private openEditor(id: string): void {
    this.closeEditor(true);
    const note = this.notes.find((n) => n.id === id);
    if (!note) return;
    const element = document.createElement("textarea");
    element.className = "note-editor";
    element.dataset["testid"] = "note-editor";
    element.maxLength = MAX_NOTE_TEXT;
    element.value = note.text;
    element.style.background = note.colour;
    const editor: Editor = { id, element };
    element.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        this.closeEditor(true);
      } else if (e.key === "Escape") {
        e.preventDefault();
        this.closeEditor(false);
      }
    });
    element.addEventListener("blur", () => this.closeEditor(true));
    this.editor = editor;
    this.overlay.append(element);
    this.positionEditor();
    element.focus();
  }

  private closeEditor(commit: boolean): void {
    const editor = this.editor;
    if (!editor) return;
    this.editor = null;
    const text = editor.element.value;
    editor.element.remove();
    if (!commit) return;
    tryWrite(() => setNoteText(this.doc, editor.id, text));
  }

  private positionEditor(): void {
    const editor = this.editor;
    const note = editor && this.notes.find((n) => n.id === editor.id);
    if (!editor || !note) return;
    const origin = worldToScreen(this.camera, note);
    const style = editor.element.style;
    style.left = `${origin.x}px`;
    style.top = `${origin.y}px`;
    style.width = `${note.w * this.camera.zoom}px`;
    style.height = `${note.h * this.camera.zoom}px`;
    style.fontSize = `${NOTE_FONT_SIZE * this.camera.zoom}px`;
    style.padding = `${NOTE_PADDING * this.camera.zoom}px`;
  }
}
