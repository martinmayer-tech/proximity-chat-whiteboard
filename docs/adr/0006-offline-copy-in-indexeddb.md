---
title: "ADR 0006: Offline copy of each board in IndexedDB"
summary: "canvas-web keeps a y-indexeddb copy of each board, keyed by board name."
status: "proposed"
component: "canvas-web"
version: "0.2.0"
---
# ADR-0006 - Offline copy of each board in IndexedDB

**Feature:** 0000002-board-persistence
**Decided by:** agent
**Date:** 2026-12-11T01:03:44Z

## Context

A page shows nothing while `sync-server` is unreachable. The north star fixes y-indexeddb for the browser copy.

## Decision

- `canvas-web` opens `IndexeddbPersistence` with the board name as the database name.
- `canvas-web` owns that IndexedDB store. No other component reads it.
- The Yjs merge on reconnect settles any edit made offline.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| No offline copy | Less code | Outage hides work | The north star asks for it |
| A service worker cache of the page | Page loads offline | More scope and cache rules | Offline page load is out of scope |

## Affected Components

| Component | Impact |
|-----------|--------|
| canvas-web | Adds y-indexeddb and owns the browser store |

## Consequences

**Positive:**
- Notes show at once on reload, before the socket connects.

**Negative:**
- Each browser keeps a copy of every board it opened, with no expiry.

**Risks:**
- A stale copy can bring back old notes. The CRDT merge keeps it consistent, and deletion is out of scope.
