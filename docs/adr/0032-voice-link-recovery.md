---
title: "ADR 0032: Voice link recovery"
summary: "Failed voice links rebuild, outbound signals keep under the relay cap, and a page back from the cache rejoins."
status: "proposed"
component: "canvas-web"
version: "0.24.0"
---
# ADR-0032 - Voice link recovery

**Feature:** 0000036-voice-link-recovery
**Decided by:** agent
**Date:** 2026-12-12T10:26:56Z

## Context

ADR-0009 caps each connection at 60 signals a second, and ADR-0015 lets each page hold 8 links. One link sends an offer and several candidates, so 8 new links can pass the cap. The relay then drops candidates, and links fail. A failed link never rebuilt, and a page back from the cache never published presence again.

## Decision

- A link whose state turns `failed` closes, and the mesh syncs. The offerer opens a fresh link with a new offer.
- An offer on a link that holds a remote description replaces that link.
- A token bucket paces outbound signals. It sends up to 10 at once and refills 40 a second, so any 1000 ms window holds at most 50.
- On a `pageshow` with `persisted`, a null local state becomes `{ cursor: null, voice: null }`. A mesh in voice then rebuilds its links.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Raise the relay cap | No client change | A larger flood per connection, and still a fixed limit | Pacing keeps any mesh size under the cap |
| ICE restart on failure | Keeps the connection | Needs both ends to agree, and more signal states | A fresh link reuses the tested set-up path |
| Leave voice on `pagehide` | Releases the microphone early | Needs a rejoin on return, and the person lost voice | The return path rebuilds links anyway |

## Consequences

**Positive:**
- Voice recovers from a failed link and from the cache without a rejoin.

**Negative:**
- A burst past 10 signals waits up to about 2 seconds.

**Risks:**
- A link that fails at once could rebuild often. ICE takes seconds to fail, which spaces the rebuilds.
