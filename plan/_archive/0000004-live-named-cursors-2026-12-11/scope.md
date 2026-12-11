---
title: "Scope - Live named cursors"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.4.0"
---
# Scope - Live named cursors

**Feature:** 0000004-live-named-cursors
**Version:** 0.4.0

## In Scope

- The presence schema, cursor checks, stamping, and colour rule in `board-model`.
- Stamping and filtering of awareness states in `sync-server`.
- Remote cursors with name labels in `canvas-web`, sent at most 20 times per second.
- The `sync-server` doc fixes from backlog 0000017.

## Out of Scope

- Follow mode, which jumps the view to a person. The story map found it as a gap.
- Voice, proximity ranges, and positional audio. Roadmap rows 5 to 7 cover them.
- Avatars and selection highlights.
- A per-connection rate cap on awareness updates.

## Deferred

- Availability target. The local stack has no SLO until a deployed target exists.
