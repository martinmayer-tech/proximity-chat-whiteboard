import { describe, expect, it } from "vitest";
import type { Note } from "board-model";
import { dragMove, noteAt, startDrag } from "./board-input.ts";

function note(id: string, x: number, y: number, w = 100, h = 100): Note {
  return { id, x, y, w, h, text: "", colour: "#ffeb99" };
}

describe("req-001-pointer-input", () => {
  it("AC-1: returns the topmost note under a point, and undefined off every note", () => {
    const notes = [note("a", 0, 0), note("b", 50, 50)];
    expect(noteAt(notes, { x: 60, y: 60 })?.id).toBe("b");
    expect(noteAt(notes, { x: 10, y: 10 })?.id).toBe("a");
    expect(noteAt(notes, { x: 100, y: 100 })?.id).toBe("b");
    expect(noteAt(notes, { x: 151, y: 0 })).toBeUndefined();
    expect(noteAt([], { x: 0, y: 0 })).toBeUndefined();
  });

  it("AC-2: a note drag keeps the grab offset as the pointer moves", () => {
    const camera = { x: 0, y: 0, zoom: 2 };
    const notes = [note("a", 10, 10)];
    const drag = startDrag(notes, camera, { x: 40, y: 40 }, 7);
    expect(drag).toEqual({ kind: "note", pointerId: 7, id: "a", offset: { x: 10, y: 10 } });
    const move = dragMove(drag, camera, { x: 60, y: 40 });
    expect(move).toEqual({ kind: "note", id: "a", x: 20, y: 10 });
  });

  it("AC-3: a pan drag moves the camera by the screen delta", () => {
    const camera = { x: 0, y: 0, zoom: 2 };
    const drag = startDrag([note("a", 500, 500)], camera, { x: 10, y: 10 }, 3);
    expect(drag).toEqual({ kind: "pan", pointerId: 3, last: { x: 10, y: 10 } });
    const move = dragMove(drag, camera, { x: 30, y: 0 });
    expect(move).toEqual({
      kind: "pan",
      camera: { x: -10, y: 5, zoom: 2 },
      drag: { kind: "pan", pointerId: 3, last: { x: 30, y: 0 } },
    });
  });
});
