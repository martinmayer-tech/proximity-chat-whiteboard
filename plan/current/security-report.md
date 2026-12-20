---
title: "Security Report - 0000077-board-history-compaction"
summary: "Security review of the board history reset."
---
# Security report - 0000077-board-history-compaction

## Findings

| Finding | Location | Severity | Mitigation |
|---------|----------|----------|------------|
| A client with write access can force repeated resets by heavy editing. Each reset adds an archive row of up to 4 MiB | `src/sync-server/src/history.ts`, `board_history_archive` | Medium | Partly mitigated. A reset needs the ratio and 64 KiB, and the 4 MiB size cap bounds each row. No retention or rate cap exists. Not mitigated beyond that |
| The archive keeps note text after a person deletes the note | `board_history_archive` | Medium | Accepted (R-004). Same database access as `board_documents`. Recorded in the data contract |
| `beforeSync` decodes each update to check retired clocks | `src/sync-server/src/server.ts` | Low | The board size cap bounds each message. Decoding is linear in its size |
| The retired clock map grows by one entry per client session | `src/board-model/src/history.ts` | Low | About 6 bytes per session, counted in the ratio. Not mitigated |
| Malformed update bytes | `holdsRetired` | Low | Mitigated. A decode error refuses the update with `board-reset` |
| SQL in the reset transaction | `src/sync-server/src/storage.ts` | Low | Mitigated. Both statements use parameters |
| Logs | reset and refusal lines | Low | Mitigated. Lines hold the board name and sizes, never content |

No credential, path traversal, or new dependency appears in the change.

## Risk register cross-check

- R-001 recovery loses a change: mitigated by reapply tests and the archive.
- R-002 refusal loops: mitigated. Recovery always builds a new document, and the soak shows 60 recoveries with no loop.
- R-003 archive growth: open, matches the first finding.
- R-004 archive keeps deleted content: accepted.
- R-005 reset time: open. The soak reset ran without a failed store or a missed window.

## Overall risk rating

Medium. No critical or high finding.

## Top actions before production

1. Add archive retention or a reset rate cap per board (candidate backlog entry).
2. State archive retention in the operator docs.
