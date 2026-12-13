---
title: "ADR 0038: Store retry"
summary: "A board whose store failed stays loaded and retries every 5 seconds, and a stop that can't store exits 1."
status: "proposed"
component: "sync-server"
version: "0.29.0"
---
# ADR-0038 - Store retry

**Feature:** 0000057-durable-stores
**Decided by:** agent
**Date:** 2026-12-13T03:21:47Z

## Context

Hocuspocus 4.10 keeps a board in memory after a failed store, but the next unload drops it. A short PostgreSQL outage therefore lost edits after the database returned. A stop during an outage dropped edits and still exited 0.

## Decision

- The server tracks boards whose last store failed, and logs each failure as JSON.
- A `beforeUnloadDocument` hook keeps an unstored board loaded while the server runs.
- A timer calls `retryFailedStores` every 5 seconds.
- `destroy()` returns the boards it could not store, and `main.ts` exits 1 when any remain.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Retry inside the store call | One place | Holds the Hocuspocus save lock for the whole outage | Hocuspocus already queues the failed store |
| Write failed states to disk | Survives a crash | A second store with its own failures | ADR-0005 accepts loss on a crash |
| Patch Hocuspocus | Fixes the root | A fork to keep up | Hooks reach the same result |

## Consequences

**Positive:**
- A short outage loses no edit, and a failed stop shows as exit 1.

**Negative:**
- A long outage holds unstored boards in memory.

**Risks:**
- A Hocuspocus update could rename `retryFailedStores`. The REQ-001 test catches it.
