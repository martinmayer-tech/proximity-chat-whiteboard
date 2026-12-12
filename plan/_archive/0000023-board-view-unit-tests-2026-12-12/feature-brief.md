---
title: "Feature Brief - 0000023-board-view-unit-tests"
summary: "The board view's logic moves into pure functions with Vitest tests, and note redraws touch only changed notes."
---
# Feature Brief - Board view unit tests

## Business Goal

The next goal in the north star asks for unit tests on the board view. Later polish features change the board view, so they need a fast test net first.

## Features

- US-001: As a maintainer, I want the board view's logic in tested pure functions, so that I can change it without a browser.
- US-002: As a person on a busy board, I want an edit to redraw one note only, so that the board stays fast.

## Target Architecture

### Components

`canvas-web` gains `board-input.ts` with pure functions. `BoardView` calls them and keeps only PixiJS and DOM work.

### Data Ownership

No change. `canvas-web` reads notes and writes them only through `board-model`.

### Integration Points

None new.

## Stack

Unchanged. Vitest 5 in the `node` environment.

## Scope Boundaries

### In Scope

- Pure functions: hit test, drag start, drag move, wheel steps, grid layout, editor box, and note diff.
- Vitest tests for each.
- `BoardView` redraws only added, changed, and removed notes.

### Out of Scope

- Tests that render PixiJS or need a DOM.
- Note deletion (row 13).

### Deferred

Nothing deferred.

## Non-Functional Requirements

- The new unit tests run in under 2 s.
- A text edit to one note on a board of 200 notes redraws 1 note.

## Scenario Paths

- Happy path: a person drags, pans, zooms, and edits notes as before. The end-to-end suite passes unchanged.
- Failure path: a function gets a point outside every note, and the hit test returns no note.

## Acceptance Criteria

1. Unit tests cover the hit test, drag start, and drag move.
2. Unit tests cover wheel steps, grid layout, and the editor box.
3. Unit tests cover the note diff, and `BoardView` redraws only the notes the diff names.
4. The existing end-to-end suite passes unchanged.
