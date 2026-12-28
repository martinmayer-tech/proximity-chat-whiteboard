---
title: "ADR 0015: Voice link cap by mutual nearest peers"
summary: "Each browser links to at most 8 voice peers. A pair links only when each end is among the other's 8 nearest, so both ends agree."
status: "superseded"
component: "canvas-web"
version: "0.10.0"
---
# ADR-0015 - Voice link cap by mutual nearest peers

**Feature:** 0000024-voice-peer-cap
**Decided by:** agent
**Date:** 2026-12-12T01:12:00Z
**Superseded by:** ADR-0103

## Context

The hearing radius closes links to distant peers (ADR-0011). A crowd in one place still makes each browser hold one link per person in range, with an HRTF panner each (S-501). The first goal in the north star wants one big group to talk together. The next goal asks that a crowd can't overload a browser.

## Decision

- `MAX_VOICE_LINKS = 8` per browser. A group of up to 9 people still links fully.
- A client's nearest set holds up to 8 other voice clients within the close radius, by distance and then the lower client id.
- A pair links when the range rule holds and each end is in the other's nearest set.
- Each browser computes both nearest sets from the awareness positions, so both ends reach the same answer.
- The answerer applies the same rule to a new offer.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Each end keeps its own 8 nearest | One ranking per browser | A pair can be in one list and not the other, so links half open | Both ends must agree (ADR-0011) |
| Cap of 4 | Lower cost | A group of 6 can't talk as one | The north star asks for a big group |
| Cap of 16 | Bigger full group | 16 HRTF panners and 16 uploads strain a low-end device | 8 keeps a group of 9 whole at half the cost |
| A media server that mixes audio | No mesh limit | A new server, outside the Limits table | Breaks the stack the north star fixes |

## Consequences

**Positive:**
- A browser holds at most 8 links in any crowd. S-501 closes.

**Negative:**
- In a group larger than 9, some people miss the farther voices.

**Risks:**
- A link can flap when two peers swap rank at the edge of a nearest set. Ties fall to the client id to keep the order stable.

## Revision

2026-12-16: ADR-0067 replaces the mutual nearest rule with a capped pairing, nearest pairs first.
