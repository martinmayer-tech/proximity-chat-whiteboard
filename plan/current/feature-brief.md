---
title: "Feature Brief - 0000077-board-history-compaction"
summary: "sync-server resets a board's Yjs history when tombstones outgrow the live content, so heap stays flat in long, busy sessions."
---
# Feature Brief - Board history compaction

## Business Goal

Each overwrite of a note field leaves a Yjs tombstone. The long soak heap grows 14 MiB per 30,000 edits, and stored state grows with it. A busy board grows without a limit.

## Features

- US-001: As a person on a busy board, I want steady server memory, so that long sessions stay fast.
- US-002: As a person with offline edits, I want my note changes kept after a reset, so that I lose no clean work.
- US-003: As an operator, I want the old board state kept on each reset, so that I can restore it.

## Target Architecture

### Components

- `board-model`: board rebuild, history ratio, retired state vector, and note reapply.
- `sync-server`: reset trigger, archive table, stale-client refusal, and soak check.
- `canvas-web`: reset recovery and a notice.

### Data Ownership

`sync-server` owns `board_documents` and the new `board_history_archive` table.

### Integration Points

- Close code 4409 `board-reset` on the Hocuspocus WebSocket and on agent event streams.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- Reset trigger, archive, stale-client refusal, client recovery in `canvas-web` and the soak clients.
- A flat-heap check in the soak.

### Out of Scope

- A restore tool for archived states.
- Undo history across a reset.

### Deferred

- Idle board unload (backlog 0000079).
- Accepting the growth (backlog 0000080).

## Acceptance Criteria

- AC-001: When a board's stored state passes the history ratio, the server resets its history, and every client converges on the same notes.
- AC-002: Before each reset, the server writes the old state to `board_history_archive`.
- AC-003: The server refuses a sync message that holds structs or deletes from before a reset, with close code 4409.
- AC-004: After a reset close, a client reapplies the note changes that its local copy holds and the server lacks, and shows how many.
- AC-005: In the soak, the last-quarter mean heap is within 4 MiB of the second-quarter mean. At least one reset runs.
