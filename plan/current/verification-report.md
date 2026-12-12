---
title: "Verification Report - 0000023-board-view-unit-tests"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000023-board-view-unit-tests

## What ran

- Vitest for `canvas-web` in Node, in the working tree and in a clean clone.
- The Playwright end-to-end suite against the new board view, with `sync-server` and Vite started by its config.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 hit test | Unit run | verified | `test-req-001-pointer-input.test.ts:10` passes. The later of two overlapping notes wins, edges count, and an empty point returns `undefined` |
| REQ-001 | AC-2 note drag | Unit run | verified | `test-req-001-pointer-input.test.ts:19` passes. A 20-pixel move at zoom 2 moves the note 10 units |
| REQ-001 | AC-3 pan drag | Unit run | verified | `test-req-001-pointer-input.test.ts:28` passes |
| REQ-002 | AC-1 wheel steps | Unit run | verified | `test-req-002-view-layout.test.ts:8` passes, with the clamp at 3 either way |
| REQ-002 | AC-2 grid spacing | Unit run | verified | `test-req-002-view-layout.test.ts:15` passes. At zoom 0.1 the spacing is 128 units, a 12.8-pixel step |
| REQ-002 | AC-3 editor box | Unit run | verified | `test-req-002-view-layout.test.ts:24` passes |
| REQ-003 | AC-1 diff | Unit run | verified | `test-req-003-note-diff.test.ts:10` passes |
| REQ-003 | AC-2 one redraw | Unit run | verified | `test-req-003-note-diff.test.ts:20` passes. One edit among 200 notes names 1 id |
| REQ-003 | AC-3 live notes unchanged | Browser run | verified | All 22 end-to-end tests pass, the 4 live notes tests among them |
| NFR-001 | New tests under 2 s | Vitest time | verified | The `canvas-web` unit run took under 1 s in all |
| NFR-002 | 1 redraw per edit | Unit run | verified | As REQ-003 AC-2. `board-view.ts:178` to `board-view.ts:192` redraws only the diff ids |
