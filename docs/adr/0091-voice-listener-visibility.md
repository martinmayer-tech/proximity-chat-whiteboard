---
title: "ADR 0091: Voice listener visibility"
summary: "The voice bar lists every other person in voice and marks people off the board. Presence names lose characters that reorder or hide text."
status: "accepted"
component: "canvas-web"
version: "0.73.0"
---
# ADR-0091 - Voice listener visibility

**Feature:** 0000094-voice-listener-visibility
**Decided by:** agent
**Date:** 2026-12-25T11:01:28Z

## Context

A page whose cursor is `null` publishes its listener position as `voice.position`. That covers a pointer that leaves the board, so the server relays it as valid. A changed client could stay in voice with no cursor, and the page showed no cursor and no list. People could not see who heard them. Person names also kept control and bidirectional characters, which ADR-0052 strips from agent token names only.

## Decision

- `voiceRoster` reads awareness and lists each other person in voice, with the mute flag and whether they have a cursor.
- The voice bar shows that list, in or out of voice. A person with no cursor reads `(off board)`.
- `cutName` in `board-model` removes the ADR-0052 character class before the length cap. The server stamp and the page read both use it.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Refuse voice with no cursor | Closes the gap at the server | Drops people whose pointer leaves the board | That pointer move is normal |
| Show off-board listeners as cursors | Uses the board | Puts a cursor where no pointer is | A list states the fact |
| Clean names in `sync-server` only | One place | A page could relay an old dirty name | `board-model` serves both sides |

## Consequences

**Positive:**
- Everyone in voice is visible, and names show their real letters.

**Negative:**
- A board with many people in voice shows a long list.

**Risks:**
- A name made only of hidden characters reads as empty.
