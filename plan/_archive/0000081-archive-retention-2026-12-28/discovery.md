---
title: "Discovery - 0000081-archive-retention"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000081-archive-retention

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with seventy-five shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, on origin/main after PR 102` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.77.0`.
- Constraining ADRs: ADR-0077 (the human chose the archive), ADR-0078 (the reset), ADR-0083 (pool limits), ADR-0092, ADR-0093.
- `storage.ts` adds one archive row per reset, in the transaction that stores the new state. Nothing deletes a row.
- A row holds up to 4 MiB. A reset needs a stored size of 64 KiB and a ratio of 4, and the server measures a board at most every 30 seconds.
- A member can therefore force about 120 resets an hour, which is up to 480 MiB of archive.
- The archive serves an operator who restores a board by SQL.
- If the server kept only the newest rows, the same member could push every good state out within minutes.
- The index `board_history_archive_name` covers the name and the time. PostgreSQL holds the states out of line, so a query on the other columns reads no state.
- Repo instructions: None.
