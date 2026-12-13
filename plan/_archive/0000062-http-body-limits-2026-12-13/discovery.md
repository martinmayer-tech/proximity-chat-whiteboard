---
title: "Discovery - 0000062-http-body-limits"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000062-http-body-limits

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with thirty-four shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 36` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.34.0`. `sync-server` is at `0.22.0`, and `agent-mcp` at `0.2.0`.
- Constraining ADRs (unless superseded): ADR-0022 (agent tokens), ADR-0023 (note routes), ADR-0024 (agent tools), and ADR-0037 (third hunt rows).
- Pass 3 probes found these:
  - `readJson` throws inside its read loop, which destroys the request. About half the oversized bodies get a connection reset, not 413.
  - A reset can also break the next request on the same connection.
  - `openapi.yaml` gives `maxLength: 2000` for note text, which counts code points. The server counts UTF-16 code units, so 1,500 emoji pass the spec but get 400.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
