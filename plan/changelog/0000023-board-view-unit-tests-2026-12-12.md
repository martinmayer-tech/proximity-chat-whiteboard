# Changelog (0000023-board-view-unit-tests, 12 Dec 2026)

**Feature:** Board view unit tests
**Version:** 0.9.0
**PR:** [#10](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/10). The north-star skill sets the link in its post-merge commit

## What changed

- `canvas-web` adds `board-input.ts`, with pure functions for the hit test, drags, wheel steps, the grid, the editor box, and the note diff (ADR-0014).
- `BoardView` calls those functions and keeps only PixiJS and DOM work.
- `BoardView` keeps one container per note and redraws only the notes an update adds or changes. It destroys removed notes.
- Vitest covers each function with 8 new tests in Node.

## Why

The next goal in the north star asks for unit tests on the board view. Later polish features change the board view behind these tests.

## Deviations

- `gridLayout` takes the camera only. The design named width and height, which a pure layout does not use.

## Validation results

- 124 tests pass in a clean clone, with 4 PostgreSQL tests skipped for no database: 36 `board-model`, 35 `canvas-web` unit, 31 `sync-server`, 22 end-to-end.
- One text edit among 200 notes needs exactly one redraw.
- The security review found no critical, high, or medium issue. No package changed.

## Skipped phases

None
