---
title: "ADR 0060: Pixel ratio and text zoom"
summary: "The board view follows pixel ratio changes and scales note text resolution with zoom."
status: "accepted"
component: "canvas-web"
version: "0.50.0"
---
# ADR-0060 - Pixel ratio and text zoom

**Feature:** 0000050-pixel-ratio-and-text-zoom
**Decided by:** agent
**Date:** 2026-12-15T05:07:53Z

## Context

The bug hunt found that the board blurs after a browser zoom and at high zoom (backlog 0000050).

## Decision

- A media query watcher resizes the renderer on each ratio change.
- Note text resolution is the ratio times the zoom, in powers of two, capped at 8.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Poll the ratio | No media query | Wakes the page often | A media query fires only on change |
| Redraw text at every zoom | Sharpest | Rasterises on every wheel tick | Powers of two redraw rarely |

## Consequences

**Positive:**
- The board stays sharp after browser and board zoom.

**Negative:**
- High zoom text uses larger textures.

**Risks:**
- A cap of 8 still blurs text past zoom 8.
