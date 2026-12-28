---
title: "Discovery - 0000088-multi-replica-revoke"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000088-multi-replica-revoke

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with seventy-nine shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, on origin/main after PR 106` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.81.0`.
- Constraining ADRs: ADR-0022 and ADR-0053 (revoke closes sockets), ADR-0083 (token expiry), ADR-0092 (checks after a join), ADR-0093 (removal of a member).
- `onRevoke` and `onRemove` close sockets in the memory of one process only.
- Each new connection checks its token and membership against PostgreSQL after it joins. Only connections from before the revoke stay open.
- Until now, the token expiry bounds the gap. An agent token may live for days.
- PostgreSQL sends a `NOTIFY` inside a transaction only once that transaction commits. It drops notices for a listener that is away.
- Two servers also hold separate copies of each board, and the later store wins. That is a wider limit than this row, so several servers still can't share the editing of a board.
- Repo instructions: None.
