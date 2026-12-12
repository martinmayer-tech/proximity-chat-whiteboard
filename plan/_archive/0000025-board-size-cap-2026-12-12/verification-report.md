---
title: "Verification Report - 0000025-board-size-cap"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000025-board-size-cap

## What ran

- Vitest for `sync-server` in Node, in the working tree and in a clean clone.
- A real `sync-server` on a random port with a cap of 20000 bytes. Two Hocuspocus providers joined one board: a watcher and a writer.
- The full end-to-end suite at the default cap.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 growth refused | Unit run | verified | `test-req-001-size-check.test.ts:32` passes. The check refuses the next long note, and the document stays the same size |
| REQ-001 | AC-2 shrink allowed | Unit run | verified | `test-req-001-size-check.test.ts:44` passes. A delete on a full board passes |
| REQ-001 | AC-3 under the cap | Unit run | verified | `test-req-001-size-check.test.ts:52` passes, under 1 ms per update on average |
| REQ-002 | AC-1 refusal | Integration run | verified | `test-req-002-size-refusal.test.ts:56` passes. The writer's provider closes with reason `board-too-large`, and the watcher's board stays between 10000 and 20000 bytes |
| REQ-002 | AC-2 log | Integration run | verified | The same test finds a `refused` line with `reason` `board-too-large` and the board name |
| REQ-002 | AC-3 existing sync | Test run | verified | 35 `sync-server` tests and 23 end-to-end tests pass at the default cap |
| NFR-001 | At most 4 MiB | Integration run | verified | As REQ-002 AC-1 with a cap of 20000 bytes. The same code path applies the 4 MiB default |
| NFR-002 | Under 1 ms per update | Unit run | verified | As REQ-001 AC-3 |

The client sees code 1000, not 4413. Hocuspocus 4 closes the document and sends only the reason (deviation in the build log).
