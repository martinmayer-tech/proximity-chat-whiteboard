import { describe, expect, it } from "vitest";
import type { Note } from "board-model";
import { diffNotes } from "./board-input.ts";

function note(id: string, x = 0, text = ""): Note {
  return { id, x, y: 0, w: 100, h: 100, text, colour: "#ffeb99" };
}

describe("req-003-note-diff", () => {
  it("AC-1: names added, changed, and removed notes, and leaves out unchanged ones", () => {
    const previous = [note("keep"), note("move"), note("edit", 0, "old"), note("gone")];
    const next = [note("keep"), note("move", 40), note("edit", 0, "new"), note("new")];
    expect(diffNotes(previous, next)).toEqual({
      added: ["new"],
      changed: ["move", "edit"],
      removed: ["gone"],
    });
  });

  it("AC-2: one text edit among 200 notes needs exactly one redraw", () => {
    const previous = Array.from({ length: 200 }, (_, i) => note(`n${String(i).padStart(3, "0")}`));
    const next = previous.map((n, i) => (i === 120 ? { ...n, text: "edited" } : n));
    const diff = diffNotes(previous, next);
    expect(diff.added.length + diff.changed.length + diff.removed.length).toBe(1);
    expect(diff.changed).toEqual(["n120"]);
  });
});
