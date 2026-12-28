---
title: "ADR 0101: Proximity model"
summary: "The distance rules move into a package with no dependency. Each app passes its own four distances."
status: "proposed"
component: "proximity-model"
version: "0.83.0"
---
# ADR-0101 - Proximity model

**Feature:** 0000114-proximity-model
**Decided by:** agent
**Date:** 2026-12-28T05:50:16Z

## Context

ADR-0100 needs the same distance rules in the service, the SDK, and the whiteboard. Today they sit in `canvas-web` with fixed numbers.

## Decision

- `proximity-model` holds the checks of points and distances, the volume, the range rule, and the audio place.
- A caller passes four distances: `reference`, `fadeStart`, `silence`, and `close`. They must rise in that order, and `silence` may equal `close`.
- The numbers of the whiteboard stay in `canvas-web`.
- `meshLinks` stays in `canvas-web` until row 90 removes it.
- `board-model` keeps its own cursor check, so it gains no dependency.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Put the rules in `board-model` | No new package | Other apps would pull in Yjs and the note schema | The rules have nothing to do with notes |
| Default distances in the package | Less for an app to set | A game map and a floor plan share no scale | A wrong default sounds broken |

## Consequences

**Positive:** the service and every app follow one set of rules.

**Negative:** two packages check a point until row 90.

**Risks:** none found.
