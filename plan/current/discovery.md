---
title: "Discovery - 0000025-board-size-cap"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000025-board-size-cap

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with ten shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 11` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.10.0`
- Prior features (`plan/_archive/`): 0000001 to 0000007, and 0000022 to 0000024.
- Constraining ADRs (unless superseded): ADR-0005 (PostgreSQL storage and debounce), ADR-0009 (rate cap and warn once).
- Component / data-ownership map (`docs/`): `sync-server` owns each board document and the `board_documents` table.
- `server.ts` caps one WebSocket message at 1 MiB with `maxPayload`. No cap bounds a board's total size.
- Hocuspocus 4.10 calls `beforeSync` with the message type and payload before it applies a sync step 2 or an update. A throw there closes that connection with the thrown code and reason.
- `limits.ts` holds `createWarnOnce` and `createRateCap`, with unit tests.
- Backlog 0000016 and finding S-103 of 0000002 ask for a refusal when a board would pass a fixed size, with a log line.
