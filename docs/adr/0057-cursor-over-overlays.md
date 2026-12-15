---
title: "ADR 0057: Cursor over overlays"
summary: "The board view reads cursor moves and leaves on the board host, not the canvas."
status: "accepted"
component: "canvas-web"
version: "0.47.0"
---
# ADR-0057 - Cursor over overlays

**Feature:** 0000051-cursor-over-overlays
**Decided by:** agent
**Date:** 2026-12-15T04:43:29Z

## Context

The bug hunt found that a cursor over the editor vanishes for others (backlog 0000051).

## Decision

- The board view listens for `pointermove` and `pointerleave` on the host for the cursor.
- Drags keep their canvas listeners.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Turn off pointer events on overlays | No new listener | The editor and button need the pointer | They would stop working |
| Leave as is | No change | The cursor vanishes | Peers lose track of the editor |

## Consequences

**Positive:**
- Peers see a cursor over every overlay.

**Negative:**
- The voice bar also moves the cursor.

**Risks:**
- A new overlay outside the host would bring the gap back.
