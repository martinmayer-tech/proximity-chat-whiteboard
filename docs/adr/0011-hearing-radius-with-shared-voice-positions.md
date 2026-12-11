---
title: "ADR 0011: Hearing radius with shared voice positions"
summary: "Voices fade out at 2000 world units, and links open and close by the distance between published voice positions."
status: "accepted"
component: "canvas-web"
version: "0.7.0"
---
# ADR-0011 - Hearing radius with shared voice positions

**Feature:** 0000007-proximity-range
**Decided by:** agent
**Date:** 2026-12-11T04:52:31Z

## Context

ADR-0009 links every voice peer on a board, and ADR-0010 fades each voice with the inverse model. That model never reaches silence. The north star asks that distant groups don't disturb each other. Each end decides about a link on its own, so both ends must reach the same answer. A peer sees the cursor of another page, but not its fallback listener position.

## Decision

- The hearing radius is 2000 world units. A range gain of 1 holds up to 1500 units, then falls linearly to 0 at 2000.
- A link opens when the distance is at most 2000 units. An open link closes when the distance passes 2400 units.
- A person's voice position is the cursor. While the cursor is null, the page publishes `voice.position`, its listener position. The page removes the field when the cursor returns.
- Both ends measure between the same two voice positions. A peer with no position counts as out of range.
- The offerer opens a link only within 2000 units. An answerer ignores an offer from a peer beyond 2400 units.
- Each voice runs through a range `GainNode` after its panner. Without Web Audio, the audio element volume takes the range gain.
- `board-model` adds the optional `position` to the voice schema, with the cursor bound of 1e9. This is an additive change to awareness state, with no stored data.
- The term "voice position" names this shared point. The glossary records it.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Range on the cursor only | No schema change | A pointer leave would drop every link | People often move the pointer off the board while they talk |
| Publish the position on every move | One field to read | Doubles awareness updates against the cap of 30 per second | The cursor already carries the position while it exists |
| Range check in `sync-server` | One place to decide | The server would track positions and drop signals mid-handshake | Links stay a browser concern, as ADR-0009 sets |
| One radius for open and close | Fewer constants | Links flap as a cursor jitters at the edge | A 400-unit gap costs little |
| A cap on links per browser | Bounds a crowd too | Mutes members of one big group | The north star asks for big groups. Backlog 0000021 holds it |

## Affected Components

| Component | Impact |
|-----------|--------|
| board-model | `Voice` gains an optional `position` |
| canvas-web | Publishes the voice position, applies the range to links and gain |

## Consequences

**Positive:**
- Distant groups hear nothing of each other, and each browser links only to peers in range.
- Moving together still forms one group.

**Negative:**
- A crowd in one place still makes a full mesh. S-501 stays open for that case.
- A page that leaves the pointer off the board publishes one extra awareness update.

**Risks:**
- The ends can disagree for a moment while awareness updates travel. An unanswered offer then waits for the next move.
