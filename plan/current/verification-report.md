---
title: "Verification Report - 0000061-note-edit-limits"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000061-note-edit-limits

## What ran

- Vitest for `board-model`, including a timed edit start on 64,000 items.
- Vitest for `canvas-web`, whose editor calls `commit`.
- The pass 3 probes `p1-overlimit.ts`, `p8-double-commit.ts`, and `p9-edit-cost.ts` against the new build.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 fix lands | Unit run | verified | `test-req-001-overlong-note.test.ts:23` passes |
| REQ-001 | AC-2 growth throws | Unit run | verified | `test-req-001-overlong-note.test.ts:35` passes |
| REQ-002 | AC-1 fast start | Unit run | verified | `test-req-002-single-walk.test.ts:19` passes. The probe shows 10 ms for 64,000 items, against 22 s before |
| REQ-002 | AC-2 edge inserts | Unit run | verified | `test-req-002-single-walk.test.ts:27` passes |
| REQ-003 | AC-1 second commit | Unit run | verified | `test-req-003-single-commit.test.ts:6` passes |
| REQ-004 | AC-1 embed goes | Unit run | verified | `test-req-004-embed-same-text.test.ts:6` passes |
| REQ-005 | AC-1 no write | Unit run | verified | `test-req-005-line-ends.test.ts:10` passes |
| REQ-005 | AC-2 line ends kept | Unit run | verified | `test-req-005-line-ends.test.ts:21` passes |
