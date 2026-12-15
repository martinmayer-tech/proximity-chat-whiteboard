---
title: "ADR 0047: Backlog clearance rows"
summary: "The human asked the agent to clear the backlog. The agent adds one roadmap row for each of the 14 open entries and sets the north star active."
status: "accepted"
component: "-"
version: "0.37.0"
---
# ADR-0047 - Backlog clearance rows

**Feature:** none (roadmap upkeep)
**Decided by:** agent
**Date:** 2026-12-15T03:19:27Z

## Context

The north star read achieved with 13 open backlog entries. The agent then filed 0000065 for two voice tests that failed CI on PR 40. The human asked the agent to clear the backlog.

## Decision

- Each open entry becomes one roadmap row, and the row keeps the entry's id.
- 0000065 goes first, because its flaky tests can fail every later run's CI.
- 0000037 comes next, as the only medium entry.
- The security entries follow, then agent access, then polish.
- 0000033 goes last, as the largest row.
- The agent sets `status: active` in `plan/north-star.md` to restart the loop.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Group entries by theme | Fewer runs | Mixed risks in one diff | Each row keeps one risk theme, as in ADR-0037 |
| Leave the low entries | Less work | The human asked to clear the backlog | The human's request decides |

## Consequences

**Positive:**
- Each entry gets a test that fails before its fix.

**Negative:**
- Fourteen runs remain before the north star reads achieved again.

**Risks:**
- A fix can surface a new fault. The clean clone and CI gate each row.
