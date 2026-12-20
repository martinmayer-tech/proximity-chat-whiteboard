---
title: "ADR 0080: Seventh goal rows"
summary: "The human set a seventh goal for code quality, unit coverage, and security. Four audits found gaps. The agent adds seven roadmap rows and files two backlog entries."
status: "accepted"
component: "-"
version: "0.63.0"
---
# ADR-0080 - Seventh goal rows

**Feature:** none (roadmap upkeep)
**Decided by:** agent
**Date:** 2026-12-20T19:00:00Z

## Context

The human asked for a code improvement exercise with engineering excellence, unit coverage, and security. Four read-only audits ran in parallel. They covered `sync-server`, `canvas-web`, `board-model` with `agent-mcp`, and CI with the supply chain. No package can measure coverage, because `@vitest/coverage-v8` is missing. `pnpm audit` reports no known vulnerabilities.

## Decision

- Row 64 adds the coverage gate and type-aware lint first, so later rows show their coverage gain.
- Row 66 fixes the medium `sync-server` findings. These include sockets that outlive their token, the edit and reset race, and missing PostgreSQL timeouts. They also include an open TURN route with auth off, and unbounded maps.
- Row 67 bounds untrusted peer and API data in `board-model` and `agent-mcp`.
- Row 68 fixes the voice signalling races and queue limits in `canvas-web`.
- Row 69 sends `frame-ancestors` as a header, removes the wildcard CSP fallback, runs images unprivileged and pinned, adds Dependabot, and sets job timeouts.
- Row 70 closes the unit test gaps the audits listed.
- Row 65, added at the human's request, runs mutation testing with Stryker. It shows whether tests catch faults, which coverage alone cannot show.
- Backlog 0000088 holds the multi-replica revoke. Backlog 0000089 holds the per-owner edit rate cap.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One row for all findings | One PR | Too large to review or roll back | Rows stay small |
| A row per component | Clear owner | Mixes security and test work | Theme rows match the goal bullets |
| Move PostgreSQL to scram auth | Defence in depth | ADR-0005 accepts trust auth in compose | No host port is published |

## Consequences

**Positive:**
- CI shows coverage, and each audit finding has a row or a backlog entry.

**Negative:**
- Type-aware lint may flag existing code, and row 64 must fix it.

**Risks:**
- Closing sockets at token expiry may drop people whose page does not renew tokens. Row 66 must check the renewal path.
