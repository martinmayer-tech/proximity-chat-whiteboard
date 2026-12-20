---
title: "Acceptance Evidence - 0000077-board-history-compaction"
summary: "Checks, security findings, and execution evidence for the board history reset."
---
# Acceptance evidence - 0000077-board-history-compaction

**Decision:** accepted by the agent. Busy boards reset their Yjs history past the ratio. Clients converge, old history gets refused, and each reset archives the old state. The soak heap stays flat.

## Checks

| Check | Result |
|-------|--------|
| Library audit | No dependency change |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 384 passed (board-model 77, agent-mcp 17, canvas-web 134, sync-server 156) |
| E2E | 53 passed in a clean clone. A first clean-clone run lost the Chromium drawing surface in 37 tests. The rerun and a working-tree run passed |
| Soak | 60 clients, 180 seconds: 5,397 edits, 1 reset, 60 client recoveries, heap 21.9 to 24.0 MiB |
| Archetype gates | none installed |
| Self-correction | 2 rework cycles on the soak (rejoin before unload, clients not exiting) |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1 | `src/board-model/test/test-req-001-board-rebuild.test.ts`, `src/sync-server/test/test-req-001-history-reset.test.ts` |
| REQ-001 | AC-2 | `src/sync-server/soak/board-soak.test.ts`, `src/sync-server/test/test-req-001-flat-heap.test.ts` |
| REQ-002 | AC-1 | `src/sync-server/test/test-req-002-stale-refusal.test.ts` |
| REQ-002 | AC-2 | `src/canvas-web/src/test-req-002-reset-recovery.test.ts` |
| REQ-003 | AC-1 | `src/sync-server/test/test-req-003-history-archive.test.ts` |
| REQ-003 | AC-2 | none. The rollback path has no test (see below) |

## Security

No critical or high finding. Two medium findings: forced resets grow the archive (backlog 0000081), and the archive keeps deleted note text (R-004, accepted).

## Execution evidence

- A live server with low thresholds reset a board. A fresh client then held 450 bytes against 11,129 before, with equal notes.
- A client with pre-reset state got reason `board-reset`, and the board kept 3 notes.
- A reapplied offline change reached another client.
- `board_history_archive` held one 11,129-byte row.
- Not verifiable: the page banner count, because no browser flow forces a reset on demand.
- Unverified (docs only): REQ-003 AC-2, the rollback on a failed archive.

## Deviations

- Board connections close with code 1000 and reason `board-reset`. Only event streams use 4409.
- `BoardStore.reset` is optional, because the flaky test store has none.
- The short soak uses 32 KiB and a forced ratio of 3 (ADR-0078).

## Docs edit pass

7 changed docs, 1 cycle, 3 changes, prose-check exit 0.
