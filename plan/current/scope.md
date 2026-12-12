---
title: "Scope - Voice link recovery"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.24.0"
---
# Scope - Voice link recovery

**Feature:** 0000036-voice-link-recovery
**Version:** 0.24.0

## In Scope

- A join attempt that a leave ends.
- Link rebuilds and offer catches.
- Signal pacing under the relay cap.
- Presence and voice after a return from the cache.

## Out of Scope

- The same user in two tabs (backlog 0000054).
- The relay cap in `sync-server`.

## Deferred

- Nothing deferred.
