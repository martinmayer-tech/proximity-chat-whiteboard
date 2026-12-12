---
title: "Verification Report - 0000055-size-cap-estimate"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000055-size-cap-estimate

## What ran

- Vitest for `sync-server`: the size cap against Yjs replicas, and real servers with real providers.
- The pass 2 size probes, rerun against the fix.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 scattered deletes | Unit run | verified | `test-req-001-weighted-estimate.test.ts:33` passes. Before the fix, the board reached 109823 bytes |
| REQ-001 | AC-2 over-cap batch | Integration run | verified | `test-req-001-weighted-estimate.test.ts:60` passes |
| REQ-001 | AC-3 shrinking delete | Unit run | verified | `test-req-001-weighted-estimate.test.ts:82` passes |
| REQ-002 | AC-1 large first sync | Integration run | verified | `test-req-002-full-board-message.test.ts:27` passes. Before the fix, no note arrived |
| REQ-002 | AC-2 state past the cap | Integration run | verified | `test-req-002-full-board-message.test.ts:38` passes |
