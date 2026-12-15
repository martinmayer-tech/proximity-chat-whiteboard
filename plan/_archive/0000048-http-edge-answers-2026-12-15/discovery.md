---
title: "Discovery - 0000048-http-edge-answers"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000048-http-edge-answers

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with forty-three shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 46` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.43.0`. `sync-server` is at `0.25.0`.
- Constraining ADRs (unless superseded): ADR-0023 (agent routes), ADR-0029 (event stream limits), ADR-0035 (API edge fixes), and ADR-0047 (backlog clearance rows).
- Pass 3 probes found these:
  - A WebSocket upgrade on the notes path gets 101 from Hocuspocus.
  - An absolute-form request line gets the Hocuspocus welcome text.
  - `/healthz` and upgrade refusals send no Cache-Control header.
  - `openapi.yaml` lists no 415 on the note writes.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
