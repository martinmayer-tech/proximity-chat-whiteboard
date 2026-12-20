---
title: "Verification Report - 0000077-board-history-compaction"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000077-board-history-compaction

## What ran

- `sync-server` from `src/main.ts` on port 4777 with a local PostgreSQL 16, sign-in off, and low history thresholds (`HISTORY_RATIO=1.5`, `HISTORY_FORCE_RATIO=2`, `HISTORY_MIN_BYTES=4000`, `HISTORY_QUIET_MS=500`).
- A Node client script with Hocuspocus providers against that server, then a SQL query on `board_history_archive`.
- The board soak at 60 clients for 180 seconds against PostgreSQL 16.
- The server stopped after the run.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 board past the ratio resets | Client script | verified | Client A got close reason `board-reset`. A fresh client listed the same notes. Its state was 450 bytes against 11,129 before |
| REQ-001 | AC-2 soak heap stays flat | Soak run | verified | 5,397 edits, 1 reset, 60 client recoveries, converged. Heap 21.9 to 24.0 MiB over 11 samples |
| REQ-002 | AC-1 old history refused | Client script | verified | A client that held the pre-reset state got reason `board-reset`. The fresh client still listed 3 notes |
| REQ-002 | AC-2 local changes come back | Client script | verified | `reapplyNotes` wrote 1 note on a reloaded board. Another client then saw x 999 |
| REQ-002 | AC-2 page banner count | Browser | not-verifiable | No browser flow can force a reset on demand here. Unit tests cover `resetNoticeText` and the reapply count |
| REQ-003 | AC-1 reset archives old state | SQL query | verified | One `board_history_archive` row for `board:verify-0077`, 11,129 bytes, with `archived_at` set |
| REQ-003 | AC-2 failed archive keeps the board | Code read | unverified (docs only) | The PostgreSQL `reset` rolls back on error, and the history check then keeps the board. No run forced a failure |

## Deviation found

Hocuspocus closes a board connection with code 1000 and the reason. The brief named code 4409. Clients match the reason, and only event streams send 4409. The docs and ADR-0078 now say so.
