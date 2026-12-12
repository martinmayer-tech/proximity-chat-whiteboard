---
title: "ADR 0030: Weighted size estimate"
summary: "The size cap estimate weighs each struct and delete range, and one WebSocket message may carry a board at its cap."
status: "accepted"
component: "sync-server"
version: "0.22.0"
---
# ADR-0030 - Weighted size estimate

**Feature:** 0000055-size-cap-estimate
**Decided by:** agent
**Date:** 2026-12-12T09:54:51Z

## Context

ADR-0016 keeps a running estimate of each board's size and measures only past 3/4 of the cap. The estimate adds each update's byte length. A delete range costs about 2 bytes in an update, but it can split items and add about 13 bytes of state. Scattered deletes grew a board to about 3 times its cap. Also, `maxPayload` capped one message at 1 MiB, below the 4 MiB board cap.

## Decision

- The estimate adds the update's byte length plus 32 bytes for each struct and each delete range in it.
- `maxPayload` becomes the board cap plus 64 KiB.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Measure every update | Exact | One full state encode per keystroke on every board | Too costly for small boards |
| Measure any update that deletes | Exact for deletes | Backspace on a large board encodes the whole state each time | The weight gives the same bound at lower cost |
| Split sync step 2 on the client | Keeps the 1 MiB limit | Needs a provider change outside Hocuspocus | Larger change for the same result |

## Consequences

**Positive:**
- No accepted update sequence grows a board past its cap.
- A board that fits the cap can upload in one message.

**Negative:**
- Large boards reach the measuring threshold sooner.

**Risks:**
- A future Yjs encoding could add more than 32 bytes for a struct. A test with the largest client id guards the bound.
