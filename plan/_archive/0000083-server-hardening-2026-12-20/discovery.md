---
title: "Discovery - 0000083-server-hardening"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000083-server-hardening

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with sixty-five shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, at origin/main 9475cb2 after PR 74` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.65.0`.
- Constraining ADRs: ADR-0007 (fail-closed auth), ADR-0022 (agent tokens), ADR-0069 (TURN credentials), ADR-0077 and ADR-0078 (history reset), ADR-0080.
- The `sync-server` audit confirmed these in code:
  - `edit` checks `history.resetting` once, before `await openDirectConnection`. A reset that starts in that gap snapshots the board first, so the edit lands after and gets lost.
  - `allowsSize` adds to its estimate before `transact`. A failed transact leaves the estimate high.
  - Person and agent tokens get checked only at connect. Only a revoke closes a live socket.
  - `new pg.Pool({ max: 5 })` sets no connection or query timeout.
  - With `AUTH_DISABLED=true` and `TURN_SECRET` set, any caller gets TURN credentials. The relay e2e suite runs with both set.
  - The memory store keeps every reset's old state in an array that nothing reads.
  - `lastChange` in `history.ts` keeps one entry per board name forever.
- `DirectConnection.transact` runs its callback synchronously inside `Y.Doc.transact`.
- The page reconnects on a `board-reset` close by building a new provider. A refused document gets no new connection.
- Open backlog: 0000079, 0000080, 0000081, 0000088, 0000089. None serves this row. Left.
- Repo instructions: None.
