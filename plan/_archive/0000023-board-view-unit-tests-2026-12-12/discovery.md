---
title: "Discovery - 0000023-board-view-unit-tests"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000023-board-view-unit-tests

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with eight shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 9` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.8.0`
- Prior features (`plan/_archive/`): 0000001 to 0000007 and 0000022.
- Constraining ADRs (unless superseded): ADR-0002 (PixiJS on WebGL), ADR-0012 (roadmap order), ADR-0013 (lint).
- Component / data-ownership map (`docs/`): `canvas-web` reads notes and writes them only through `board-model`. This feature owns no data.
- `src/canvas-web/src/board-view.ts` holds one class, `BoardView`, of 284 lines. Its logic sits in private methods that need PixiJS and a DOM, so Vitest in the `node` environment can't reach them.
- Pure logic inside it: the topmost-note hit test, the drag start and move, the wheel step clamp, the grid layout, and the editor box.
- `refreshNotes` destroys and redraws every note on each document update.
- `camera.ts` already holds pure camera functions with tests in `test-req-003-infinite-canvas.test.ts`.
- Backlog 0000013 asks for pure hit test and drag functions with Vitest tests, and updates to changed notes only.
