---
title: "ADR 0003: Large release budget for the walking skeleton"
summary: "product.yml sets releaseSize large, because the skeleton crosses every layer at once."
status: "proposed"
component: "-"
version: "0.1.0"
---
# ADR-0003 - Large release budget for the walking skeleton

**Feature:** 0000001-shared-canvas-skeleton
**Decided by:** agent
**Date:** 2026-12-11T00:09:01Z

## Context

The default release budget is 8 points. The skeleton holds five requirements near 12 points. It has to cross the schema, the server, the browser, Compose, and CI to prove the stack.

## Decision

`product.yml` sets `releaseSize: large`, a budget of 14 points. Later features keep this value unless a smaller slice suits them.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Keep medium and split CI out | Smaller PR | A feature with no CI merges untested code | CI is part of the skeleton |
| Keep medium and drop note editing | Smaller PR | The board shows nothing useful | No visible outcome |

## Affected Components

| Component | Impact |
|-----------|--------|
| all | One larger first PR |

## Consequences

**Positive:**
- The first merge holds a running, tested stack.

**Negative:**
- The first P3 reviews more code.

**Risks:**
- A larger slice raises the chance of a failed check. The 5-attempt stop still applies.
