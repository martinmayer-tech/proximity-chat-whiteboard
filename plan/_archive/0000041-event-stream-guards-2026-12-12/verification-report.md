---
title: "Verification Report - 0000041-event-stream-guards"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000041-event-stream-guards

## What ran

- Vitest for `sync-server` against a real server, with real WebSocket clients.
- The token cap tests against the memory store and a fresh PostgreSQL database.
- The pass 2 probes for the crash, the token race, and the stream count, rerun against the fix.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 oversized frame | Integration run | verified | `test-req-001-stream-errors.test.ts:29` passes |
| REQ-001 | AC-2 server keeps serving | Integration run | verified | `test-req-001-stream-errors.test.ts:36` passes. Before the fix, the run raised 3 unhandled errors |
| REQ-001 | AC-3 other streams open | Integration run | verified | `test-req-001-stream-errors.test.ts:49` passes |
| REQ-002 | AC-1 text frame | Integration run | verified | `test-req-002-stream-frames.test.ts:25` passes |
| REQ-002 | AC-2 binary frame | Integration run | verified | `test-req-002-stream-frames.test.ts:31` passes |
| REQ-002 | AC-3 ping | Integration run | verified | `test-req-002-stream-frames.test.ts:37` passes |
| REQ-003 | AC-1 five streams | Integration run | verified | `test-req-003-stream-cap.test.ts:33` passes |
| REQ-003 | AC-2 sixth refused | Integration run | verified | `test-req-003-stream-cap.test.ts:38` passes |
| REQ-003 | AC-3 slot freed | Integration run | verified | `test-req-003-stream-cap.test.ts:44` passes |
| REQ-004 | AC-1 memory store | Integration run | verified | `test-req-004-token-cap-race.test.ts:42` passes |
| REQ-004 | AC-2 PostgreSQL | Integration run | verified | `test-req-004-token-cap-race.test.ts:70` passes. Before the fix, 51 issues got 201 |
| REQ-004 | AC-3 other person | Integration run | verified | `test-req-004-token-cap-race.test.ts:77` passes |
