---
title: "ADR 0039: Measure at the cap"
summary: "Past 3/4 of the cap, the size check measures only when the weighted estimate would pass the cap, and restarts the estimate from each measure."
status: "proposed"
component: "sync-server"
version: "0.30.0"
---
# ADR-0039 - Measure at the cap

**Feature:** 0000058-size-check-cost
**Decided by:** agent
**Date:** 2026-12-13T03:36:00Z

## Context

ADR-0016 measured the real size of every update past 3/4 of the cap. A pass 3 probe measured 231 to 327 ms per measure on a 3.7 MB board. One person typing at 20 keys a second stalled every board on the server. ADR-0030 makes the weighted estimate an upper bound on state growth.

## Decision

- Past 3/4 of the cap, an update passes without a measure while the estimate plus its weight stays within the cap.
- Each measure resets the estimate to the measured size.
- An update whose estimate would pass the cap gets a measure, as before.
- `createSizeCap` takes an optional `onMeasure` callback, so tests can count measures.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Rate cap document updates | Bounds the cost per connection | Slows fast typists and pastes on every board | The estimate removes the cost at its source |
| Measure on a worker thread | Keeps the event loop free | Copies 4 MiB per update between threads | Still one full encode per keystroke |
| Keep measuring past 3/4 | Exact | Stalls the server | The weighted bound already guarantees the cap |

## Consequences

**Positive:**
- A board near the cap costs about one measure per few thousand keystrokes.

**Negative:**
- A board within a few updates of the cap still measures each update.

**Risks:**
- A future Yjs encoding could pass the 32-byte weight. The weighted estimate tests guard the bound.
