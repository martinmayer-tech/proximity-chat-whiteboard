---
title: "Verification Report - 0000034-note-text-integrity"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000034-note-text-integrity

## What ran

- Vitest for `board-model` with two Yjs replicas that pass incremental updates and full states.
- Playwright with two Chromium browsers on a real `sync-server`.
- Fuzz runs in the scratchpad: 20000 random emoji edits, and 20000 concurrent edit pairs.
- A run of REQ-003 AC-3 against the `board-model` of `9a7d6ea`.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 shared high surrogate | Unit run | verified | `test-req-001-surrogate-safe-text.test.ts:26` passes |
| REQ-001 | AC-2 shared low surrogate | Unit run | verified | `test-req-001-surrogate-safe-text.test.ts:35` passes |
| REQ-001 | AC-3 cut at the limit | Unit run | verified | `test-req-001-surrogate-safe-text.test.ts:47` passes |
| REQ-002 | AC-1 unchanged commit | Unit run | verified | `test-req-002-merged-text-edit.test.ts:18` passes with no update sent |
| REQ-002 | AC-2 edits merge | Unit run | verified | `test-req-002-merged-text-edit.test.ts:32` passes in both directions |
| REQ-002 | AC-3 deleted note | Unit run | verified | `test-req-002-merged-text-edit.test.ts:48` passes |
| REQ-003 | AC-1 close without typing | Two browsers | verified | `test-req-003-editor-keeps-edits.spec.ts:47` passes |
| REQ-003 | AC-2 edits in two places | Two browsers | verified | `test-req-003-editor-keeps-edits.spec.ts:59` passes |
| REQ-003 | AC-3 emoji through the editor | Two browsers | verified | `test-req-003-editor-keeps-edits.spec.ts:71` passes, and fails with the old `board-model` |
