---
title: "Security Report - 0000095-board-membership"
summary: "Security review of board owners, members, and invites."
---
# Security report - 0000095-board-membership

An independent reviewer read the diff and ran probes against it. It found no way past the membership check, and no critical or high finding.

## Findings

| Finding | Location | Severity | Mitigation |
|---------|----------|----------|------------|
| One failed database query cut a member off until a reload | `src/sync-server/src/server.ts` `recheck` | Medium | Fixed. The check runs twice more within a second |
| Parallel claims passed the cap of 200 owned boards on PostgreSQL | `src/sync-server/src/storage.ts` `open` | Low | Fixed with a lock per account. A test measured 4 claims for 1 free place before the fix |
| A removal closed an agent's other boards on the same socket | `src/sync-server/src/server.ts` `closeMember` | Low | Fixed. Only the one board closes |
| The member panel kept an old refusal after a person claimed a board | `src/canvas-web/src/App.tsx` | Low | Fixed. The list loads again once the board opens |
| The `board-full` sentence led people to a voided link | `src/canvas-web/src/RefusedPage.tsx` | Low | Fixed. It now asks for a new link |
| In memory mode, a restart gives a board to the first person back | `src/sync-server/src/membership.ts` | Low | Accepted. The quirks file limits memory mode to development and tests |
| A stranger can open an existing board first and own it | `src/sync-server/src/storage.ts` `open` | Medium | Accepted in ADR-0093. The quirks file holds the operator SQL |

No credential appears in the diff. The row adds no dependency.

## What held

- Socket sign-in, token renewal, agent routes, event streams, and token issue all check membership.
- A removal that lands during a join, an upgrade, or a request body is caught by a second check.
- SQL takes parameters only. The invite table holds SHA-256 hashes of 256-bit random codes.
- The code stays in the address fragment and out of the server log.

## Risk register cross-check

- R-003 and R-004: mitigated, with tests.
- R-001, R-002, and R-006: open by design, with operator steps in the docs.
- R-005: open until row 80. One instance runs today.

## Overall risk rating

Medium, because the first person to open an old board owns it.

## Top actions before production

1. Have each team lead open their existing boards right after the upgrade.
2. List the owners with the SQL in the `sync-server` quirks file.
