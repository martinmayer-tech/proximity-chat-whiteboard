---
title: "ADR 0014: Pure board input functions and a note diff redraw"
summary: "The board view's logic moves into pure functions that Vitest tests in Node, and the view redraws only notes that a diff names."
status: "proposed"
component: "canvas-web"
version: "0.9.0"
---
# ADR-0014 - Pure board input functions and a note diff redraw

**Feature:** 0000023-board-view-unit-tests
**Decided by:** agent
**Date:** 2026-12-12T00:42:50Z

## Context

`BoardView` holds its hit test, drag, wheel, grid, and editor logic in private methods that need PixiJS and a DOM. Vitest runs `canvas-web` tests in the `node` environment, so no unit test reaches that logic. Each document update also destroys and redraws every note (backlog 0000013).

## Decision

- A new module, `src/canvas-web/src/board-input.ts`, holds the logic as pure functions over `Note`, `Camera`, and `Point`. It imports no PixiJS and no DOM type.
- `BoardView` calls those functions and keeps only PixiJS and DOM work.
- `diffNotes` names the ids added, changed, and removed. `BoardView` keeps one container per note id and redraws only those ids. Container order follows `listNotes`, which sorts by id.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Test `BoardView` in jsdom with a mocked PixiJS | Tests the class as it is | A large mock that drifts from PixiJS, and a new dev dependency | Pure functions need no mock |
| Vitest browser mode | Real WebGL in tests | A browser per unit run, slower than Node | The end-to-end suite already covers rendering |
| Keep the full redraw | No z-order risk | Cost grows with the note count | Backlog 0000013 asks for it, and the diff is small to test |

## Consequences

**Positive:**
- Pointer and layout logic has fast unit tests.
- A text edit redraws one note.

**Negative:**
- `BoardView` and `board-input.ts` share the drag type, so a change to one touches both.

**Risks:**
- A stale container after a missed diff. The live notes end-to-end tests cover add, move, and edit.
