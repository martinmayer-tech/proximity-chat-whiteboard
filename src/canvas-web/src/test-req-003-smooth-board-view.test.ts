import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Container, Graphics, Text, Ticker, UPDATE_PRIORITY } from "pixi.js";
import { beginTextEdit, createNote, moveNote } from "board-model";
import * as Y from "yjs";
import { BoardView } from "./board-view.ts";

// The real BoardView runs in Node over real PixiJS scene objects (ADR-0088). Only the renderer and the DOM are fakes.

type Listener = (event: unknown) => void;

class FakeElement {
  dataset: Record<string, string> = {};
  style: Record<string, string> = {};
  hidden = false;
  clientHeight = 600;
  classList = { toggle: vi.fn() };
  private readonly listeners = new Map<string, Listener[]>();
  addEventListener(type: string, listener: Listener): void {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener]);
  }
  fire(type: string, event: object): void {
    for (const listener of this.listeners.get(type) ?? []) listener({ preventDefault: () => {}, ...event });
  }
  getBoundingClientRect = () => ({ left: 0, top: 0 });
  append = vi.fn();
  prepend = vi.fn();
  remove = vi.fn();
  focus = vi.fn();
  setPointerCapture = vi.fn();
  hasPointerCapture = () => false;
}

/** Stands in for Application: the ticker renders at LOW priority, as PixiJS's TickerPlugin does. */
class FakeApp {
  static last: FakeApp;
  readonly stage = new Container();
  readonly screen = { width: 800, height: 600 };
  readonly canvas = new FakeElement();
  readonly ticker = new Ticker();
  readonly render = vi.fn();
  private onResize = () => {};
  readonly renderer = {
    resolution: 1,
    on: (_: string, listener: () => void) => { this.onResize = listener; },
    off: vi.fn(),
    resize: vi.fn(),
  };
  destroy = vi.fn();
  private now = 0;
  constructor() {
    FakeApp.last = this;
    this.ticker.add(this.render, undefined, UPDATE_PRIORITY.LOW);
  }
  init = () => Promise.resolve();
  frame(): void {
    this.ticker.update((this.now += 20));
  }
  /** Renders straight after the resize event, as PixiJS's ResizePlugin does. */
  resizeTo(width: number, height: number): void {
    Object.assign(this.screen, { width, height });
    this.onResize();
    this.render();
  }
}

vi.mock("pixi.js", async (original) => ({
  ...(await original<typeof import("pixi.js")>()),
  Application: function () { return new FakeApp(); },
}));
vi.mock("./pixel-ratio.ts", () => ({ watchPixelRatio: () => () => {} }));

let doc: Y.Doc;
let view: BoardView;
let app: FakeApp;
let selection: FakeElement;

const world = () => app.stage.children[1]!;
const grid = () => app.stage.children[0] as Graphics;
/** Where each drawn note sits, by its text. */
const drawn = (text: string) =>
  world().children.find((note) => (note.children[1] as Text).text === text)!;

function addNote(x: number, y: number, text: string): string {
  const id = createNote(doc, { x, y });
  beginTextEdit(doc, id).commit(text);
  return id;
}

beforeEach(async () => {
  vi.stubGlobal("window", { devicePixelRatio: 1 });
  vi.stubGlobal("document", {
    activeElement: null,
    createElement: (tag: string) => {
      const element = new FakeElement();
      if (tag === "div") selection = element;
      return element;
    },
  });
  doc = new Y.Doc();
  const host = new FakeElement() as unknown as HTMLElement;
  view = await BoardView.create(host, new FakeElement() as unknown as HTMLElement, doc, () => {});
  app = FakeApp.last;
});

afterEach(() => vi.unstubAllGlobals());

describe("req-003-smooth-board-view", () => {
  it("AC-1: a move keeps the drawn note and its text, and moves its container", () => {
    const id = addNote(10, 20, "hello");
    const note = drawn("hello");
    const text = note.children[1];
    moveNote(doc, id, 110, 220);
    expect(world().children.length).toBe(1);
    expect(drawn("hello") === note).toBe(true);
    expect(note.destroyed).toBe(false);
    expect(note.children[1] === text).toBe(true);
    expect([note.x, note.y]).toEqual([110, 220]);
  });

  it("AC-1: a move from another page keeps the drawn note", () => {
    const id = addNote(10, 20, "hello");
    const note = drawn("hello");
    const peer = new Y.Doc();
    Y.applyUpdate(peer, Y.encodeStateAsUpdate(doc));
    moveNote(peer, id, 300, 40);
    Y.applyUpdate(doc, Y.encodeStateAsUpdate(peer));
    expect(drawn("hello") === note).toBe(true);
    expect([note.x, note.y]).toEqual([300, 40]);
  });

  it("AC-1: a drag moves the selection outline with the kept note", () => {
    addNote(10, 20, "hello");
    const note = drawn("hello");
    app.canvas.fire("pointerdown", { button: 0, pointerId: 1, clientX: 20, clientY: 30 });
    app.canvas.fire("pointermove", { pointerId: 1, clientX: 70, clientY: 90 });
    expect(drawn("hello") === note).toBe(true);
    expect([note.x, note.y]).toEqual([60, 80]);
    expect([selection.hidden, selection.style["left"], selection.style["top"]]).toEqual([false, "60px", "80px"]);
  });

  it("AC-1: a text change still redraws the note", () => {
    const id = addNote(10, 20, "hello");
    const note = drawn("hello");
    doc.transact(() => {
      moveNote(doc, id, 50, 60);
      beginTextEdit(doc, id).commit("bye");
    });
    expect(note.destroyed).toBe(true);
    expect([drawn("bye").x, drawn("bye").y]).toEqual([50, 60]);
  });

  it("AC-2: many camera changes in one frame draw the grid once, before the render", () => {
    app.frame();
    app.render.mockClear();
    const clear = vi.spyOn(grid(), "clear");
    const cameraChanges = vi.fn();
    view.onCameraChange = cameraChanges;
    for (let i = 0; i < 5; i++) app.canvas.fire("wheel", { clientX: 400, clientY: 300, deltaY: -10, deltaMode: 0 });
    // The camera and the cursor callback stay immediate, so notes and cursors move together.
    expect(cameraChanges).toHaveBeenCalledTimes(5);
    expect(world().scale.x).toBe(view.currentCamera.zoom);
    app.frame();
    expect(clear).toHaveBeenCalledTimes(1);
    expect(clear.mock.invocationCallOrder[0]).toBeLessThan(app.render.mock.invocationCallOrder[0]!);
    app.frame();
    expect(clear).toHaveBeenCalledTimes(1);
  });

  it("AC-2: a resize draws the grid for the new size before its own render", () => {
    app.frame();
    app.resizeTo(1600, 600);
    expect(grid().bounds.maxX).toBeGreaterThan(1500);
    const clear = vi.spyOn(grid(), "clear");
    app.frame();
    expect(clear).not.toHaveBeenCalled();
  });

  it("AC-2: a destroyed view draws no grid on a later frame", () => {
    app.frame();
    const clear = vi.spyOn(grid(), "clear");
    app.canvas.fire("wheel", { clientX: 0, clientY: 0, deltaY: -10, deltaMode: 0 });
    clear.mockClear();
    view.destroy();
    app.frame();
    expect(clear).not.toHaveBeenCalled();
  });
});
