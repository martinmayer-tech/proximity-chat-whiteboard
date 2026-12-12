---
title: "ADR 0027: Memory board store"
summary: "Without a database, sync-server keeps each board's state in a map until a restart, so memory boards outlive their last connection."
status: "accepted"
component: "sync-server"
version: "0.20.0"
---
# ADR-0027 - Memory board store

**Feature:** 0000035-api-edge-fixes
**Decided by:** agent
**Date:** 2026-12-12T09:18:04Z

## Context

ADR-0005 keeps boards in PostgreSQL. Without `DATABASE_URL`, the docs say boards live in memory until a restart. Hocuspocus unloads a board when its last connection closes, so a memory board vanishes at once. An agent's REST edit to a board that no one holds gets 201 and then disappears.

## Decision

- Without `DATABASE_URL`, `sync-server` runs the Hocuspocus database extension over a map inside the process.
- The agent read path uses the same map for a board that isn't loaded.
- A restart still loses every memory board.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Keep boards loaded forever | No store code | Hocuspocus has no setting for it | Not supported |
| Refuse REST edits in memory mode | Honest result | Agents can't work without a database in tests and local runs | Loses a useful mode |
| Change the docs only | No code | The 201 for a note that vanishes stays | Leaves the bug |

## Consequences

**Positive:**
- Memory mode works as its docs say, for people and agents.

**Negative:**
- A long memory run holds every board it saw until a restart.

**Risks:**
- Memory use grows with the number of boards. The 4 MiB board cap bounds each one.
