---
title: "ADR 0058: Page-mode wheel zoom"
summary: "`wheelSteps` scales page-mode wheel deltas by the view height."
status: "accepted"
component: "canvas-web"
version: "0.48.0"
---
# ADR-0058 - Page-mode wheel zoom

**Feature:** 0000039-page-mode-wheel-zoom
**Decided by:** agent
**Date:** 2026-12-15T04:51:44Z

## Context

The bug hunt found that a page-mode wheel barely zooms (backlog 0000039).

## Decision

- `wheelSteps` takes the view height.
- It scales a page-mode delta by that height, then clamps to 3 steps.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One page equals one step | Gentle zoom | Ignores the page size | The view height matches browser scrolling |
| Leave as is | No change | The wheel barely zooms | People can't zoom |

## Consequences

**Positive:**
- Page-mode wheels zoom the board.

**Negative:**
- One page always zooms by the 3 step cap.

**Risks:**
- A wheel with tiny page deltas would still zoom little.
