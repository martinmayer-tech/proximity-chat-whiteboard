---
title: "ADR 0090: Sync request caps"
summary: "sync-server caps sync step 1 requests per socket and per person, refuses them on a socket with a full board unsent, and caps board connections per socket and per person."
status: "accepted"
component: "sync-server"
version: "0.72.0"
---
# ADR-0090 - Sync request caps

**Feature:** 0000093-sync-request-caps
**Decided by:** agent
**Date:** 2026-12-25T10:22:34Z

## Context

Each Yjs sync step 1 makes Hocuspocus encode the whole board for its reply. No cap covered step 1. The 2026-12-25 scan sent 2,100 bytes of step 1 messages on a paused socket, against a 3.66 MB board. Server heap rose from 180 MB to 702 MB. One socket could also open many board connections through session ids, and each got its own awareness and signal caps (ADR-0009).

## Decision

- `beforeSync` checks each step 1 before Hocuspocus builds the reply.
- A socket may send 10 step 1 messages in each 10-second window, and a person 30 across sockets. The socket cap keys on the `ws` socket, so connections that come and go share it.
- A step 1 on a socket whose `bufferedAmount` exceeds the board cap gets no reply. A reader that leaves a whole board unread gets no more copies.
- `connected` counts board connections. A socket holds at most 8, and a person at most 32.
- Each refusal closes that board connection with code 4429 and the reason `sync-rate-limited`, `slow-reader`, or `too-many-connections`. The page reconnects, as after any drop.
- An agent token counts against its owner, so many tokens cannot multiply the person caps.
- With auth off, every client is `anonymous`, so that id skips the person caps.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Cache one encoded reply per board | Fewer encodes | Still queues one copy per request on a paused socket | Backpressure bounds memory |
| Close the whole socket | Stops the client at once | Drops other boards on that socket | One board connection is the unit of refusal |
| Cap connections per IP address | Catches many accounts | Breaks people behind one NAT | Accounts are the unit of trust |

## Consequences

**Positive:**
- One socket holds at most one unread board copy beyond the cap, and one account bounds its own sync work.

**Negative:**
- A page that reconnects many times within 10 seconds waits for the next window.

**Risks:**
- A future Hocuspocus could hide the `ws` socket. The slow-reader test fails if `bufferedAmount` stops working.
