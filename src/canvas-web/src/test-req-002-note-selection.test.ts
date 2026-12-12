import { describe, expect, it } from "vitest";
import type { Note } from "board-model";
import { selectAt, selectionKey } from "./board-input.ts";

function note(id: string, x: number, y: number, w = 100, h = 100): Note {
  return { id, x, y, w, h, text: "", colour: "#ffeb99" };
}

describe("req-002-note-selection: pure selection rules", () => {
  it("AC-1: a press selects the top note, and a press on empty board selects none", () => {
    const notes = [note("a", 0, 0), note("b", 50, 50)];
    const camera = { x: 0, y: 0, zoom: 2 };

    expect(selectAt(notes, camera, { x: 120, y: 120 })).toBe("b");
    expect(selectAt(notes, camera, { x: 20, y: 20 })).toBe("a");
    expect(selectAt(notes, camera, { x: 400, y: 20 })).toBeNull();
  });

  it("AC-2: with a selection, Delete and Backspace delete, and Escape clears", () => {
    expect(selectionKey("Delete", "a")).toBe("delete");
    expect(selectionKey("Backspace", "a")).toBe("delete");
    expect(selectionKey("Escape", "a")).toBe("clear");
    expect(selectionKey("a", "a")).toBeNull();
  });

  it("AC-3: with no selection, no key acts", () => {
    expect(selectionKey("Delete", null)).toBeNull();
    expect(selectionKey("Backspace", null)).toBeNull();
    expect(selectionKey("Escape", null)).toBeNull();
  });
});
