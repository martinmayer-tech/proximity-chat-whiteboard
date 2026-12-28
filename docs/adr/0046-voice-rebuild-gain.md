---
title: "ADR 0046: Voice rebuild gain"
summary: "A link that a signal opens gets its voice placement at once, and a closed link's queued signals drop."
status: "superseded"
component: "canvas-web"
version: "0.37.0"
---
# ADR-0046 - Voice rebuild gain

**Feature:** 0000064-voice-rebuild-gain
**Decided by:** agent
**Date:** 2026-12-13T13:04:02Z
**Superseded by:** ADR-0103

## Context

The pass 3 hunt found a silent link after a rebuild and stale queued signals (P3-VOICE-1, P3-VOICE-2).

## Decision

- `onSignal` runs `placeVoices` after it opens a link.
- The pacer keys queued signals by peer and drops them when the link closes.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Set the gain in `ontrack` | Runs only when audio arrives | Needs the distance rule twice | `placeVoices` already sets every link |
| Clear the whole pacer on a close | One call | Drops other peers' signals | Other links would stall |
| Tag signals with a link number | Peers can drop stale ones | Changes the signal shape of ADR-0009 | A local drop needs no shape change |

## Consequences

**Positive:**
- Rebuilt links play at once, and peers never get a closed link's signals.

**Negative:**
- Each signal in the queue carries its peer id.

**Risks:**
- A signal sent before the close still reaches the peer.
