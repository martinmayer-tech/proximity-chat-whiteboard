---
title: "ADR 0084: Peer input bounds"
summary: "board-model caps presence names, ids, and note positions. agent-mcp caps response bodies and checks notes against the board limits."
status: "accepted"
component: "board-model"
version: "0.67.0"
---
# ADR-0084 - Peer input bounds

**Feature:** 0000084-peer-input-bounds
**Decided by:** agent
**Date:** 2026-12-20T21:54:00Z

## Context

The seventh-goal audit (ADR-0080) found peer values without size limits. A presence name or id could fill the whole 1024-byte state. A note could sit at any finite position. `agent-mcp` read whole bodies and passed any note shape to the agent.

## Decision

- `board-model` cuts presence names to 64 characters and refuses ids past 128.
- Notes refuse positions past 1e9 in either axis, the cursor limit already in use.
- `agent-mcp` reads at most 8 MiB of one body. That is twice the 4 MiB board cap.
- The `agent-mcp` note schema reuses the `board-model` id pattern, colour pattern, sizes, text limit, and position limit.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Refuse long names | Strict | A real person with a long name loses presence | Cutting keeps them visible |
| Clamp far positions | Keeps the note | Moves the note without notice | Skipping matches how readNote treats other bad fields |
| Trust Content-Length | Cheap | A server can omit or misstate it | A counted stream holds for any server |

## Consequences

**Positive:**
- A hostile peer or server can't grow page or agent memory past fixed limits.

**Negative:**
- A note stored past 1e9 no longer shows.

**Risks:**
- A long-named person sees the name cut on peer cursors.
