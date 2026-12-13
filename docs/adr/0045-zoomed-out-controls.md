---
title: "ADR 0045: Zoomed-out controls"
summary: "The delete button moves outside a note box under 48 pixels on a side, so it never covers a small note."
status: "proposed"
component: "canvas-web"
version: "0.36.0"
---
# ADR-0045 - Zoomed-out controls

**Feature:** 0000063-zoomed-out-controls
**Decided by:** agent
**Date:** 2026-12-13T12:54:06Z

## Context

At zoom 0.1 the delete button covered the whole note, so a press meant to drag deleted it (P3-CANVAS-1).

## Decision

- `deleteButtonOutside(box)` is true when the note box is under 48 pixels on a side.
- A compact outline puts the button outside the top-right corner, with a 4 pixel gap.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Scale the button with the zoom | Keeps one place | A tiny button is hard to press | People still need a button they can hit |
| Hide the button when zoomed out | Nothing to hit by accident | No delete by pointer | The Delete key alone would not serve pointer users |
| Always put the button outside | One rule | Moves the button away from large notes | The corner place still suits large notes |

## Consequences

**Positive:**
- A press on a small note never deletes it.

**Negative:**
- The button moves when the zoom passes the size rule.

**Risks:**
- A note at the view edge can push its button off screen.
