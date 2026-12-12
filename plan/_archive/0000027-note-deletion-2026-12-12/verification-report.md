---
title: "Verification Report - 0000027-note-deletion"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000027-note-deletion

## What ran

- Vitest for `board-model` and `canvas-web` in Node, in the working tree and in a clean clone.
- A real `sync-server` and the Vite dev server, driven by Playwright in Chromium with two browser contexts.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 removal | Unit run | verified | `test-req-001-delete-note.test.ts:12` passes |
| REQ-001 | AC-2 missing note | Unit run | verified | `test-req-001-delete-note.test.ts:22` passes. The document emits no update |
| REQ-001 | AC-3 concurrent edit | Unit run | verified | `test-req-001-delete-note.test.ts:35` passes. Both replicas list no notes |
| REQ-002 | AC-1 press | Unit run | verified | `test-req-002-note-selection.test.ts:10` passes |
| REQ-002 | AC-2 keys with a selection | Unit run | verified | `test-req-002-note-selection.test.ts:19` passes |
| REQ-002 | AC-3 keys with no selection | Unit run | verified | `test-req-002-note-selection.test.ts:26` passes |
| REQ-003 | AC-1 key delete syncs | Browser run | verified | `test-req-003-delete-in-browser.spec.ts:42` passes with Delete and Backspace in turn. The p95 is 66 ms over 10 deletions |
| REQ-003 | AC-2 button delete | Browser run | verified | `test-req-003-delete-in-browser.spec.ts:71` passes. The empty board hint returns |
| REQ-003 | AC-3 clear and guard | Browser run | verified | `test-req-003-delete-in-browser.spec.ts:83` and `:100` pass. Backspace in the editor edits text |
| NFR-001 | Deletion sync under 500 ms at p95 | Browser run | verified | As REQ-003 AC-1 |

The live notes drag test still passes, so a press that selects a note still drags it.
