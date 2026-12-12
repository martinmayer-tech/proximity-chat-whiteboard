---
title: "ADR 0016: Board size cap in beforeSync"
summary: "sync-server refuses an update that would grow a board past 4 MiB. It checks a cheap estimate first and measures only near the cap."
status: "accepted"
component: "sync-server"
version: "0.11.0"
---
# ADR-0016 - Board size cap in beforeSync

**Feature:** 0000025-board-size-cap
**Decided by:** agent
**Date:** 2026-12-12T01:22:00Z

## Context

`maxPayload` caps one WebSocket message at 1 MiB. No cap bounds a board's total size, so a client can grow one board without limit, and the growth reaches PostgreSQL (S-103). Hocuspocus 4.10 calls `beforeSync` before it applies a sync step 2 or an update. A throw there closes the connection with the thrown code and reason.

## Decision

- The cap is 4 MiB of encoded Yjs state per board. A board of 2000 full notes fits.
- `createSizeCap` keeps a size estimate per document. It allows at once while the estimate plus the update stays within 3/4 of the cap.
- Past that, it applies the update to a copy and measures the state. It allows the update when the result is within the cap or no larger than the current state.
- A refusal throws code 4413 and reason `board-too-large`. Hocuspocus 4 closes that document connection, not the shared socket. The client sees the reason with code 1000.
- The server logs one `refused` line per connection.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Check the stored size in the `store` hook | One check per debounce | The board has already grown in memory, and every client holds the change | The cap must stop the update before it applies |
| Add the update length to the current size, no measure | No copy | Refuses a delete on a full board | A full board must still shrink |
| Measure on every update | Exact | Copies the whole board on each keystroke | The estimate keeps small boards fast |
| Refuse with a stateless message and keep the socket | The client stays connected | Hocuspocus has no hook to drop one message and go on | A close is the supported refusal |

## Consequences

**Positive:**
- No board passes 4 MiB. S-103 closes.

**Negative:**
- A refused client reconnects with backoff and retries the same update until the person removes it locally.

**Risks:**
- The measure costs CPU near the cap. It runs only past 3/4 of the cap.
