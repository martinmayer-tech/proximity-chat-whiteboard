import { describe, expect, it } from "vitest";
import { createKeyRateCap, matchBoardRoute, newNoteRequest, noteChange } from "../src/board-api.ts";

describe("req-001-api-rules: board route and request rules", () => {
  it("AC-1: matches the note, note id, and event paths only", () => {
    expect(matchBoardRoute("/api/v1/boards/alpha/notes")).toEqual({ kind: "notes", boardId: "alpha" });
    expect(matchBoardRoute("/api/v1/boards/alpha/notes/n1")).toEqual({ kind: "note", boardId: "alpha", noteId: "n1" });
    expect(matchBoardRoute("/api/v1/boards/alpha/events")).toEqual({ kind: "events", boardId: "alpha" });
    expect(matchBoardRoute("/api/v1/boards/Alpha/notes")).toBeNull();
    expect(matchBoardRoute("/api/v1/boards/alpha/other")).toBeNull();
    expect(matchBoardRoute("/api/v1/boards/alpha/notes/bad%20id")).toBeNull();
    expect(matchBoardRoute("/api/v1/agent-tokens")).toBeNull();
  });

  it("AC-2: the request rules follow the board-model limits", () => {
    const bad = [
      newNoteRequest.safeParse({ x: 0, y: 0, text: "x".repeat(2001) }),
      newNoteRequest.safeParse({ x: Infinity, y: 0 }),
      newNoteRequest.safeParse({ x: 0, y: 0, w: 39 }),
      newNoteRequest.safeParse({ x: 0, y: 0, owner: "me" }),
      newNoteRequest.safeParse({ x: 0, y: 0, colour: "red" }),
      noteChange.safeParse({ x: 1 }),
      noteChange.safeParse({}),
    ];
    for (const result of bad) expect(result.success).toBe(false);
    expect(newNoteRequest.parse({ x: 1, y: 2 })).toEqual({ x: 1, y: 2 });
    expect(noteChange.parse({ text: "hi" })).toEqual({ text: "hi" });
    expect(noteChange.parse({ x: 1, y: 2 })).toEqual({ x: 1, y: 2 });
  });

  it("AC-3: the rate cap counts each key in fixed windows", () => {
    let time = 0;
    const allow = createKeyRateCap(20, 1000, () => time);
    const first = Array.from({ length: 21 }, () => allow("a"));
    expect(first.filter(Boolean)).toHaveLength(20);
    expect(first[20]).toBe(false);
    expect(allow("b")).toBe(true);
    time = 1000;
    expect(allow("a")).toBe(true);
  });
});
