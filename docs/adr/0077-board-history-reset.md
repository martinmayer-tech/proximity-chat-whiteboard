---
title: "ADR 0077: Board history reset"
summary: "The human approved a guarded history reset to bound Yjs board history. Idle unload and accepting the growth go to the backlog."
status: "accepted"
component: "sync-server"
version: "0.62.0"
---
# ADR-0077 - Board history reset

**Feature:** 0000077-board-history-compaction
**Decided by:** human
**Date:** 2026-12-20T13:21:46Z

## Context

A Yjs probe adds 13.8 MiB of heap per 30,000 map overwrites. Each overwrite leaves a tombstone that Yjs GC keeps. Only a history reset bounds it. A reset rewrites stored board state, so ADR-0076 sent it to the human.

## Decision

- The server resets a board's history when tombstones pass a ratio of the live content, during an edit pause.
- Before a reset, the server copies the old stored state to a new archive table. The change is additive.
- A client that gets the reset close code reapplies its local note changes as new edits and reports each conflict.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Unload idle boards | No stored data change | A busy board still grows | Backlog 0000079 |
| Accept the growth | No code change | Growth stays unbounded | Backlog 0000080 |

## Consequences

**Positive:** heap and stored state stay bounded for busy boards.

**Negative:** a reset drops undo history from before it. A client can lose a conflicting offline edit to the same note, and the client reports it.
