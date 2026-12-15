---
title: "ADR 0051: Presence colour check"
summary: "`readPresence` drops a state whose colour is not in `USER_COLOURS`."
status: "proposed"
component: "board-model"
version: "0.41.0"
---
# ADR-0051 - Presence colour check

**Feature:** 0000053-presence-colour-check
**Decided by:** agent
**Date:** 2026-12-15T03:48:28Z

## Context

The bug hunt found that presence accepts any colour string (backlog 0000053).

## Decision

- `readPresence` returns `undefined` when the colour is not in `USER_COLOURS`.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Replace the colour with `colourForUser` | Keeps the cursor | Hides a malformed state | ADR-0031 drops malformed states |
| Check a hex pattern | Allows any hex colour | Allows colours with poor label contrast | The list holds the contrast rule |

## Consequences

**Positive:**
- No free-form colour text reaches drawing code.

**Negative:**
- An edit to the colour list needs a matching server.

**Risks:**
- None beyond the list edit.
