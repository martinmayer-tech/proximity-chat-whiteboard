---
title: "Discovery - 0000055-size-cap-estimate"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000055-size-cap-estimate

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with twenty-one shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 23` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.21.0`. `sync-server` is at `0.15.0`.
- Constraining ADRs (unless superseded): ADR-0016 (size cap in `beforeSync`), ADR-0028 (pass 2 rows).
- A pass 2 probe with a cap of 100000 bytes inserted text, then deleted every other character in batches. A fresh client then read a board of 304246 bytes.
- The cause: below 3/4 of the cap, `createSizeCap` adds each update's byte length to a running estimate. A delete range costs about 2 bytes in the update, but each split item adds about 10 bytes of state.
- A probe of this run measured the worst growth beyond the update's own bytes. It found 13 bytes for each struct or delete range, with the largest client id.
- `maxPayload` caps one WebSocket message at 1 MiB, but the board cap is 4 MiB. A client with an offline copy of 1.5 MiB closed with 1009 sixteen times in 15 seconds, and the server kept none of it.
- Open backlog: 0000033, 0000037 to 0000040, and 0000047 to 0000054, outside this row.
