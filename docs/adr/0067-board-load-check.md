---
title: "ADR 0067: Board load check"
summary: "A test runs 20 clients on one board, and a unit test checks the voice cap for 20 people."
status: "accepted"
component: "sync-server"
version: "0.55.0"
---
# ADR-0067 - Board load check

**Feature:** 0000069-board-load-check
**Decided by:** agent
**Date:** 2026-12-16T22:39:02Z

## Context

No test showed a busy board (ADR-0064).

## Decision

- A sync test runs 20 providers on one memory server.
- Each adds 5 notes, and all must converge within 5 seconds.
- A unit test checks `meshLinks` for 20 people in range.
- `meshLinks` now pairs everyone in range, nearest pairs first, while both ends sit under the cap. It replaces the mutual nearest rule of ADR-0015, which left 11 of 20 people at one spot with no link.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Run 20 browsers | Real pages | Too heavy for one CI runner | CI would flake |
| A separate load tool | Bigger scale | A new tool and job | The goal asks for about 20 people |

## Consequences

**Positive:**
- CI shows how a busy board behaves.

**Negative:**
- The sync suite runs a few seconds longer.

**Risks:**
- Timing may vary on slow runners.
