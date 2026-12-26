---
title: "Scope - Sync request caps"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.72.0"
---
# Scope - Sync request caps

**Feature:** 0000093-sync-request-caps
**Version:** 0.72.0

## In Scope

- A step 1 rate cap per socket and per person.
- A refusal while a socket holds a full board of unsent bytes.
- Board connection caps per socket and per person.

## Out of Scope

- A page message for the new close reasons. The page reconnects as for any drop.
- Caps on awareness queries, which answer with small states.

## Deferred

- Nothing deferred.
