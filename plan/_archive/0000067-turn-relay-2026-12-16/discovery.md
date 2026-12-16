---
title: "Discovery - 0000067-turn-relay"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000067-turn-relay

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with fifty-two shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 57` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.52.0`. `canvas-web` is at `0.33.0`.
- Constraining ADRs (unless superseded): ADR-0009 (voice mesh), ADR-0064 (third goal rows).
- Pass 3 probes found these:
  - Voice uses host candidates only. People behind NAT or firewalls often can't connect.
  - No test proves a call works through a relay.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
