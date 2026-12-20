---
title: "Discovery - 0000077-board-history-compaction"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000077-board-history-compaction

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with sixty-one shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, at origin/main 6d7d15c after PR 69` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.61.0`.
- Constraining ADRs: ADR-0005 (board storage), ADR-0016 (size cap), ADR-0070 (soak), ADR-0076 (sixth goal rows), ADR-0077 (history reset, human decision).
- Probes found these:
  - 30,000 Yjs map overwrites add 13.8 MiB of heap and 601 KB of stored state. Each overwrite keeps a tombstone.
  - The board holds one root map, `notes`. Each note holds `x`, `y`, and a `Y.Text` body.
  - `board_documents` holds one state per board. Migrations run from `src/sync-server/migrations/`.
  - `beforeSync` can refuse a sync message and close the socket with a code.
  - `canvas-web` makes one provider and one y-indexeddb copy per board in `BoardPage`.
  - Agents edit through direct connections on the server, and event streams hold the live document.
- Open backlog: 0000079 and 0000080, both later fallbacks for this row. Left.
- Repo instructions: None.
