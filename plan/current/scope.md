---
title: "Scope - Board view unit tests"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.9.0"
---
# Scope - Board view unit tests

**Feature:** 0000023-board-view-unit-tests
**Version:** 0.9.0

## In Scope

- `board-input.ts` with pure functions for the hit test, drag, wheel, grid, editor box, and note diff.
- Vitest tests for each function.
- A `BoardView` redraw of added, changed, and removed notes only.

## Out of Scope

- Unit tests that render PixiJS or need a DOM.
- Note deletion. Row 13 covers it.

## Deferred

- Nothing deferred.
