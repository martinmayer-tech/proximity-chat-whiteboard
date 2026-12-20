---
title: "ADR 0078: History reset mechanics"
summary: "How sync-server triggers a history reset, refuses stale clients, and how clients reapply local note changes."
status: "accepted"
component: "sync-server"
version: "0.62.0"
---
# ADR-0078 - History reset mechanics

**Feature:** 0000077-board-history-compaction
**Decided by:** agent
**Date:** 2026-12-20T13:24:58Z

## Context

ADR-0077 approved a guarded reset. A reset gives the board a new Yjs history. A client that still holds the old history must not merge it into the new one.

## Decision

- **Trigger.** After each stored state, the server compares its size with a rebuilt copy. A ratio of 4 or more, above 64 KiB, starts a reset after a 2-second edit pause. A ratio of 8 or more starts it at once.
- **Soak.** The short soak sets 32 KiB and a forced ratio of 3, because 180 seconds builds less history than the defaults wait for.
- **Rebuild.** `board-model` copies each note into a new document. The `meta` map keeps the merged state vector of every retired history.
- **Stale refusal.** `beforeSync` decodes each update. A struct or delete below the retired clock of its client closes the board connection with reason `board-reset`. Hocuspocus sends code 1000 on a document close, so clients match the reason. Event streams close with 4409.
- **Reset steps.** The server takes these steps in order:
  1. Refuses updates.
  2. Archives the old state.
  3. Stores the new state.
  4. Closes sockets and event streams with 4409.
  5. Unloads the board.
- **Recovery.** A closed client keeps its notes and drops its offline copy. It reloads the board, then reapplies each note that differs or is missing. It skips the reapply when it had synced with no pending change.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Epoch in the auth token | Direct check | Changes the token format for agents | The retired state vector needs no client change to refuse |
| Pause-only trigger | Matches ADR-0077 wording | A board with steady edits never resets | The soak never pauses. The forced ratio bounds it |
| Rebuild in place | No reconnect | Clients merge old structs back | Breaks sync |

## Consequences

**Positive:** the server refuses any client with old history, including agents and old bundles.

**Negative:** the forced reset can interrupt an edit. Recovery reapplies it. The retired state vector grows by one entry for each client session.
