---
title: "ADR 0088: Eighth goal rows"
summary: "The human approved an eighth goal to fix the 2026-12-25 security scan findings and clear the backlog. The agent adds ten roadmap rows and closes one entry."
status: "accepted"
component: "-"
version: "0.70.0"
---
# ADR-0088 - Eighth goal rows

**Feature:** none (roadmap upkeep)
**Decided by:** agent
**Date:** 2026-12-25T09:48:28Z

## Context

A security scan on 2026-12-25 found that a client with no token could stop `sync-server`. PR 90 fixed that first, at the human's request. The scan also found six open issues, filed as entries 0000092 to 0000097. Five older entries stayed open. The human asked to fix the findings and the backlog as the next goal.

## Decision

- Each entry becomes one roadmap row, and the row keeps the entry's id, as in ADR-0047.
- Row 71 limits relay peers first, because it rates high.
- Rows 72 to 75 follow in order of reach. Sync caps and voice visibility come before membership and registration.
- Row 74 adds board owners and invited members. The human chose this model on 2026-12-25.
- Rows 76 and 77 clear the two medium entries left from the seventh goal.
- Row 78 adds the repository safeguards. It goes after the code rows, so required checks don't slow them.
- Rows 79 and 80 clear the two low entries.
- Row 81 closes 0000080 with no change. That entry applies only if the history reset is withdrawn, and the reset holds heap flat.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One row for all findings | One PR | Too large to review or roll back | Rows stay small |
| Full detail in each entry | Easier pickup | The repository is public, and the issues are still open | Each row writes its detail when it ships |
| Leave the low entries | Less work | The human asked to clear the backlog | The human's request decides |

## Consequences

**Positive:**
- Each finding gets a test that fails before its fix.

**Negative:**
- Ten runs remain before the north star reads achieved again.

**Risks:**
- Board membership changes who can open a board. Existing boards need an owner, and row 74 must choose one.
