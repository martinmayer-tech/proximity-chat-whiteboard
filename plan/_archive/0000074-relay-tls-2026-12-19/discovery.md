---
title: "Discovery - 0000074-relay-tls"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000074-relay-tls

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with fifty-eight shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, at origin/main 46e316a after PR 65, plus the fifth goal commit` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.58.0`. `canvas-web` is at `0.38.0`.
- Constraining ADRs (unless superseded): ADR-0065 (TURN relay), ADR-0069 (short-lived credentials), ADR-0072 (fifth goal rows).
- Probes found these:
  - Compose and CI start coturn with `--no-tls --no-dtls`.
  - `TURN_URLS` already accepts `turns:` URLs.
  - Voice stats report the path type but not the relay protocol.
  - This host has `turnserver` and `openssl`.
- Open backlog: none.
- Repo instructions: None.
