---
title: "Scope - Proximity range"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.7.0"
---
# Scope - Proximity range

**Feature:** 0000007-proximity-range
**Version:** 0.7.0

## In Scope

- An optional, bounded `voice.position` in the `board-model` presence schema.
- Pure range rules in `canvas-web`: the voice position of a peer, the range gain, and the link decision.
- A range `GainNode` per voice, after its panner.
- Links that open within 2000 units and close beyond 2400 units, at both ends, with offers checked by the answerer.
- The `voice.position` field written while the own cursor is null.
- Distance and range gain in the `window.__voice.spatial()` test hook.

## Out of Scope

- A visible hearing radius on the board. The story map found it as a gap.
- A cap on links for a crowd in one place. Backlog entry 0000021 records it.
- Volume controls per voice.

## Deferred

- Availability target. The local stack has no SLO until a deployed target exists.
