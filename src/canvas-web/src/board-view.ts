import { Application, Container, Graphics, Text } from "pixi.js";
import { BoardModelError, beginTextEdit, createNote, deleteNote, listNotes, moveNote } from "board-model";
import type { Note, TextEdit } from "board-model";
import * as Y from "yjs";
import { screenToWorld, zoomAt } from "./camera.ts";
import type { Camera, Point } from "./camera.ts";
import {
  diffNotes,
  dragMove,
  deleteButtonOutside,
  editorBox,
  gridLayout,
  NOTE_FONT_SIZE,
  NOTE_PADDING,
  noteAt,
  sameLook,
  selectAt,
  selectionKey,
  startDrag,
  textResolution,
  wheelSteps,
} from "./board-input.ts";
import type { Drag } from "./board-input.ts";
import { watchPixelRatio } from "./pixel-ratio.ts";

const NOTE_RADIUS = 8;
const MAX_NOTE_TEXT = 2000;

/** Runs a board-model write and drops its validation error, since the model rejects bad input. */
function tryWrite(write: () => void): void {
  try {
    write();
  } catch (error) {
    if (!(error instanceof BoardModelError)) throw error;
  }
}

interface Editor {
  id: string;
  element: HTMLTextAreaElement;
  /** Commits only the person's own change, so other people's edits survive (ADR-0026). */
  edit: TextEdit;
}

/** The outline around the selected note, with its delete button (ADR-0019). */
function createSelectionOutline(onDelete: () => void): HTMLDivElement {
  const outline = document.createElement("div");
  outline.className = "note-selection";
  outline.dataset["testid"] = "note-selection";
  outline.hidden = true;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "note-delete";
  button.dataset["testid"] = "note-delete";
  button.ariaLabel = "Delete note";
  button.title = "Delete note";
  button.textContent = "\u00d7";
  button.addEventListener("click", onDelete);
  outline.append(button);
  return outline;
}

/** PixiJS board view. Reads Notes from the Y.Doc and writes them only through board-model. */
export class BoardView {
  private camera: Camera = { x: 0, y: 0, zoom: 1 };
  private notes: Note[] = [];
  private drag: Drag | null = null;
  private editor: Editor | null = null;
  /** The one selected note on this page. It never syncs. */
  private selected: string | null = null;
  private readonly selection = createSelectionOutline(() => this.deleteSelected());
  private readonly grid = new Graphics();
  private readonly world = new Container({ sortableChildren: true });
  /** One container per note id, so an update redraws only the notes it changed (ADR-0014). */
  private readonly noteViews = new Map<string, Container>();
  /** Receives the pointer's world point on each move, and `null` when it leaves the canvas. */
  onPointerWorld: ((world: Point | null) => void) | undefined;
  /** Runs after each camera change. */
  onCameraChange: (() => void) | undefined;
  /** Runs with true when the browser takes the WebGL context back, and false when it returns it. */
  onSurfaceLost: ((lost: boolean) => void) | undefined;
  private readonly onDocUpdate = () => this.refreshNotes();
  /** True when the camera has changed since the grid was last drawn (ADR-0092). */
  private gridStale = false;
  /** Runs once a frame, before the render, so the grid never lags the notes (ADR-0092). */
  private readonly onFrame = () => {
    if (this.gridStale) this.drawGrid();
  };
  private readonly onResize = () => {
    // PixiJS renders straight after a resize, so the grid cannot wait for the next frame (ADR-0092).
    this.drawGrid();
    this.positionEditor();
    this.positionSelection();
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

  /** Commits the open editor's text while the document is still open (ADR-0055). */
  flush(): void {
    this.closeEditor(true);
  }

  destroy(): void {
    this.hostListeners.abort();
    this.stopRatio();
    this.closeEditor(false);
    this.selection.remove();
    this.doc.off("update", this.onDocUpdate);
    this.app.renderer.off("resize", this.onResize);
    this.app.ticker.remove(this.onFrame);
    this.app.destroy(true, { children: true });
  }

  /** Stops the pixel ratio watcher (ADR-0060). */
  private stopRatio = () => {};
  /** The resolution that note text draws at, which grows with zoom (ADR-0060). */
  private textRes = 1;

  /** Removes the host listeners, since the host outlives the view. */
  private readonly hostListeners = new AbortController();

  private mount(host: HTMLElement): void {
    const canvas = this.app.canvas;
    canvas.dataset["testid"] = "board-canvas";
    // The canvas takes focus on a press, so it receives the delete keys.
    canvas.tabIndex = 0;
    canvas.ariaLabel = "Board";
    host.prepend(canvas);
    this.overlay.append(this.selection);
    this.app.stage.addChild(this.grid, this.world);

    canvas.addEventListener("pointerdown", (e) => this.onPointerDown(e));
    canvas.addEventListener("pointermove", (e) => this.onPointerMove(e));
    canvas.addEventListener("pointerup", (e) => this.onPointerUp(e));
    canvas.addEventListener("pointercancel", (e) => this.onPointerUp(e));
    // The host holds the overlays, so the cursor stays while the pointer is over the editor (ADR-0057).
    const signal = this.hostListeners.signal;
    host.addEventListener("pointermove", (e) => this.onPointerWorld?.(screenToWorld(this.camera, this.screenPoint(e))), { signal });
    host.addEventListener("pointerleave", () => this.onPointerWorld?.(null), { signal });
    canvas.addEventListener("dblclick", (e) => this.onDoubleClick(e));
    canvas.addEventListener("wheel", (e) => this.onWheel(e), { passive: false });
    canvas.addEventListener("keydown", (e) => this.onKeyDown(e));
    // The 2D canvas fallback never fires these.
    canvas.addEventListener("webglcontextlost", () => this.onSurfaceLost?.(true));
    canvas.addEventListener("webglcontextrestored", () => this.onSurfaceLost?.(false));
    // The renderer fires resize after it applies the new size, so the grid reads the new screen.
    this.app.renderer.on("resize", this.onResize);
    // PixiJS renders at low priority, so this normal priority callback runs first (ADR-0092).
    this.app.ticker.add(this.onFrame);
    this.doc.on("update", this.onDocUpdate);
    // A browser zoom or a move to another monitor changes the ratio, so the renderer follows it (ADR-0060).
    this.stopRatio = watchPixelRatio(window, (ratio) => {
      this.app.renderer.resize(this.app.screen.width, this.app.screen.height, ratio);
      this.applyCamera();
    });

    this.applyCamera();
    this.refreshNotes();
  }

  private screenPoint(e: MouseEvent): Point {
    const rect = this.app.canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  private onPointerDown(e: PointerEvent): void {
    if (e.button !== 0 || this.drag) return;
    this.app.canvas.focus({ preventScroll: true });
    this.select(selectAt(this.notes, this.camera, this.screenPoint(e)));
    this.drag = startDrag(this.notes, this.camera, this.screenPoint(e), e.pointerId);
    this.app.canvas.setPointerCapture(e.pointerId);
  }

  private onPointerMove(e: PointerEvent): void {
    const screen = this.screenPoint(e);
    if (!this.drag || this.drag.pointerId !== e.pointerId) return;
    const move = dragMove(this.drag, this.camera, screen);
    if (move.kind === "pan") {
      this.camera = move.camera;
      this.drag = move.drag;
      this.applyCamera();
      return;
    }
    tryWrite(() => moveNote(this.doc, move.id, move.x, move.y));
  }

  private onPointerUp(e: PointerEvent): void {
    if (this.drag?.pointerId !== e.pointerId) return;
    this.drag = null;
    if (this.app.canvas.hasPointerCapture(e.pointerId)) this.app.canvas.releasePointerCapture(e.pointerId);
  }

  private onDoubleClick(e: MouseEvent): void {
    const world = screenToWorld(this.camera, this.screenPoint(e));
    const existing = noteAt(this.notes, world);
    if (existing) {
      this.openEditor(existing.id);
      return;
    }
    tryWrite(() => this.openEditor(createNote(this.doc, { x: world.x, y: world.y })));
  }

  private onKeyDown(e: KeyboardEvent): void {
    if (this.editor) return;
    const action = selectionKey(e.key, this.selected);
    if (!action) return;
    e.preventDefault();
    if (action === "delete") this.deleteSelected();
    else this.select(null);
  }

  private select(id: string | null): void {
    this.selected = id;
    this.positionSelection();
  }

  private deleteSelected(): void {
    const id = this.selected;
    if (!id) return;
    this.select(null);
    // A note another page removed first returns false and writes nothing.
    deleteNote(this.doc, id);
  }

  private onWheel(e: WheelEvent): void {
    e.preventDefault();
    this.camera = zoomAt(this.camera, this.screenPoint(e), wheelSteps(e.deltaY, e.deltaMode, this.app.canvas.clientHeight));
    this.applyCamera();
  }

  private applyCamera(): void {
    this.world.scale.set(this.camera.zoom);
    this.world.position.set(-this.camera.x * this.camera.zoom, -this.camera.y * this.camera.zoom);
    this.applyTextResolution();
    this.gridStale = true;
    this.positionEditor();
    this.positionSelection();
    this.onCameraChange?.();
  }

  /** Redraws note text only when its power of two resolution changes, so most wheel ticks cost nothing. */
  private applyTextResolution(): void {
    const next = textResolution(this.app.renderer.resolution, this.camera.zoom);
    if (next === this.textRes) return;
    this.textRes = next;
    for (const view of this.noteViews.values()) {
      const text = view.children[1];
      if (text instanceof Text) text.resolution = next;
    }
  }

  /** Draws dots in screen space for the visible part only, so the grid has no edge. */
  private drawGrid(): void {
    this.gridStale = false;
    const { width, height } = this.app.screen;
    const { first, step, radius } = gridLayout(this.camera);
    this.grid.clear();
    for (let x = first.x; x < width; x += step) {
      for (let y = first.y; y < height; y += step) {
        this.grid.circle(x, y, radius);
      }
    }
    this.grid.fill(0xc4c4bc);
  }

  private refreshNotes(): void {
    const next = listNotes(this.doc);
    const { added, changed, removed } = diffNotes(this.notes, next);
    const before = new Map(this.notes.map((note) => [note.id, note]));
    const after = new Map(next.map((note) => [note.id, note]));
    // A move only shifts the container, so its text does not redraw (ADR-0092).
    const redrawn = changed.filter((id) => {
      const [old, note, view] = [before.get(id), after.get(id), this.noteViews.get(id)];
      if (!old || !note || !view || !sameLook(old, note)) return true;
      view.position.set(note.x, note.y);
      return false;
    });
    this.notes = next;
    for (const id of [...removed, ...redrawn]) {
      this.noteViews.get(id)?.destroy({ children: true });
      this.noteViews.delete(id);
    }
    const redraw = new Set([...added, ...redrawn]);
    this.notes.forEach((note, index) => {
      if (redraw.has(note.id)) {
        const view = this.drawNote(note);
        this.noteViews.set(note.id, view);
        this.world.addChild(view);
      }
      // listNotes sorts by id, and that order is the draw order.
      const view = this.noteViews.get(note.id);
      if (view) view.zIndex = index;
    });
    if (this.editor && !this.notes.some((n) => n.id === this.editor?.id)) this.closeEditor(false);
    if (this.selected && !this.notes.some((n) => n.id === this.selected)) this.selected = null;
    this.positionEditor();
    this.positionSelection();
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
      resolution: this.textRes,
    });
    // The mask keeps long text inside the note (ADR-0059). The editor shows the full text.
    const mask = new Graphics().roundRect(0, 0, note.w, note.h, NOTE_RADIUS).fill(0xffffff);
    text.mask = mask;
    container.addChild(body, text, mask);
    return container;
  }

  private openEditor(id: string): void {
    this.closeEditor(true);
    const note = this.notes.find((n) => n.id === id);
    if (!note) return;
    const edit = beginTextEdit(this.doc, id);
    const element = document.createElement("textarea");
    element.className = "note-editor";
    element.dataset["testid"] = "note-editor";
    element.maxLength = MAX_NOTE_TEXT;
    element.value = edit.text;
    element.style.background = note.colour;
    const editor: Editor = { id, element, edit };
    element.addEventListener("keydown", (e) => {
      // An input method uses Enter and Escape to end its composition, so the editor waits (ADR-0036).
      if (e.isComposing || e.keyCode === 229) return;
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
    this.positionSelection();
    element.focus();
  }

  private closeEditor(commit: boolean): void {
    const editor = this.editor;
    if (!editor) return;
    this.editor = null;
    const text = editor.element.value;
    // A removed editor drops focus to the page body, so the canvas takes it back for the delete keys (ADR-0036).
    const hadFocus = document.activeElement === editor.element;
    editor.element.remove();
    if (hadFocus) this.app.canvas.focus({ preventScroll: true });
    this.positionSelection();
    if (!commit) return;
    tryWrite(() => editor.edit.commit(text));
  }

  private positionEditor(): void {
    const editor = this.editor;
    const note = editor && this.notes.find((n) => n.id === editor.id);
    if (!editor || !note) return;
    const box = editorBox(this.camera, note);
    const style = editor.element.style;
    style.left = `${box.left}px`;
    style.top = `${box.top}px`;
    style.width = `${box.width}px`;
    style.height = `${box.height}px`;
    style.fontSize = `${box.fontSize}px`;
    style.padding = `${box.padding}px`;
  }

  /** Frames the selected note. The outline hides while the editor is open, so Backspace edits text. */
  private positionSelection(): void {
    const id = this.selected;
    const note = id && !this.editor ? this.notes.find((n) => n.id === id) : undefined;
    this.selection.hidden = !note;
    if (!note) return;
    const box = editorBox(this.camera, note);
    const style = this.selection.style;
    style.left = `${box.left}px`;
    style.top = `${box.top}px`;
    style.width = `${box.width}px`;
    style.height = `${box.height}px`;
    this.selection.classList.toggle("compact", deleteButtonOutside(box));
  }
}
