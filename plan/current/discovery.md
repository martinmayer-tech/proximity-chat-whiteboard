---
title: "Discovery - 0000041-event-stream-guards"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000041-event-stream-guards

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with twenty shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 22` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.20.0`. `sync-server` is at `0.14.0`.
- Constraining ADRs (unless superseded): ADR-0022 (agent tokens), ADR-0023 (agent API), and ADR-0028 (pass 2 rows).
- Pass 2 probes against a real `sync-server` found these:
  - A text frame of 2000 bytes on `/api/v1/boards/{id}/events` closed the stream with 1009. Then `ws` raised an `error` event with no listener, and the process exited 1.
  - A token opened 90 streams at once. One note change then sent 90 messages.
  - A frame under 1 KiB left the stream open, though the contract says the stream takes no messages.
  - With PostgreSQL, 80 parallel token issues for one person gave 52 live tokens. The memory store held at 50.
- Causes:
  - `board-events.ts` adds `message` and `close` listeners, but no `error` listener.
  - A cap limits the upgrade rate, but nothing limits the number of open streams.
  - `token-routes.ts` counts live tokens and creates the new one in two separate steps.
- Open backlog: 0000033, 0000037 to 0000040, and 0000047 to 0000054, outside this row.
