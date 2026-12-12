---
title: "ADR 0012: Next goal feature split"
summary: "The agent splits the next goal into eleven vertical slices. Linting and board view tests come first, then hosting limits, polish, and agent access."
status: "accepted"
component: "-"
version: "0.1.0"
---
# ADR-0012 - Next goal feature split

**Feature:** roadmap
**Decided by:** agent
**Date:** 2026-12-12T00:29:38Z

## Context

The human extended the north star on 2026-12-12. The next goal asks for a hosted deployment, polish, upkeep, and agent access. The backlog already holds eight entries that match goal items. The Limits table fixes the agent access stack.

## Decision

The roadmap adds eleven features in this order:

1. ESLint in CI (backlog 0000014).
2. Board view unit tests (backlog 0000013).
3. Voice peer cap (backlog 0000021).
4. Board size cap (backlog 0000016).
5. Production build hardening: Content-Security-Policy (backlog 0000015) and no test hooks in production builds.
6. Note deletion (backlog 0000011).
7. Failure messages: refused connection banner (backlog 0000019) and WebGL message (backlog 0000020).
8. Bundle split (backlog 0000012).
9. Agent tokens: scoped and revocable, checked with jose.
10. Agent API under `/api/v1`, REST and WebSocket.
11. `agent-mcp`, which calls the agent API.

Upkeep goes first so later features land linted and behind tests. Agent access goes last because each part depends on the one before it.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Goal order: hosting, polish, upkeep, agents | Matches the north star text | Polish features change the board view before it has tests | Tests first lower the risk of each later change |
| One feature per goal bullet | Four PRs | Each slice mixes unrelated outcomes and risks | Thin slices keep each P3 small |
| One feature per backlog entry, CSP and test hooks apart | Thinnest slices | Two near-empty features for banners and build hooks | Related items share one code path and one test suite |
| Agent access as one feature | Fewer PRs | Tokens, API, and MCP each carry their own security risk | Each needs its own review |

## Consequences

**Positive:**
- Each feature ships one visible outcome, and the backlog entries close as their features ship.

**Negative:**
- Agent access arrives last, after eight features.

**Risks:**
- The ESLint feature may surface many findings in shipped code. That feature fixes or records each one.
