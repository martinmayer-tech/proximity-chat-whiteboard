---
title: "ADR 0096: Owner edit rate cap"
summary: "All agent tokens of one person share 60 calls and 8 MiB of handled board data a second."
status: "proposed"
component: "sync-server"
version: "0.79.0"
---
# ADR-0096 - Owner edit rate cap

**Feature:** 0000089-owner-edit-rate-cap
**Decided by:** agent
**Date:** 2026-12-28T02:06:08Z

## Context

ADR-0023 caps each agent token at 20 calls a second, and one person may hold 50 tokens. Each edit copies the whole board. The agent measured 10 to 23 ms per MiB, so one token on a 4 MiB board can take most of a core.

## Decision

- All tokens of one owner share 60 calls a second on the board routes and stream upgrades.
- Their note calls also share 8 MiB of handled board data a second. The server checks the budget before it copies a board, and charges the size after.
- A call past a limit gets the existing 429 `too-many-requests`.
- With auth off, the owner limits don't apply (ADR-0090).

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Only a call cap per owner | Smaller change | 60 edits on a 4 MiB board still take over 2 s of processor time a second | It misses the cost |
| Apply an edit with no copy | Cheap edits | Yjs can't take a change back, so the size cap can't refuse it | ADR-0016 needs the copy |
| A budget of measured time | Follows the real cost | The limit changes with the machine and the load | Bytes give the same answer each time |
| Keep a second copy of each busy board | Cheap edits | Double memory, and two copies to keep equal | Too much for this gap |

## Consequences

**Positive:** one person's agents use at most about a fifth of a core on copies.

**Negative:** on a board near 4 MiB, the agents of one person get 2 or 3 edits a second.

**Risks:** event streams still send every note to every stream. Entry 0000111 holds that work.
