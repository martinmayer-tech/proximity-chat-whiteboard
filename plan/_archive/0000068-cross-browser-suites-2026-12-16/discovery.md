---
title: "Discovery - 0000068-cross-browser-suites"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000068-cross-browser-suites

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with fifty-three shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 58` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.53.0`. `canvas-web` is at `0.34.0`.
- Constraining ADRs (unless superseded): ADR-0064 (third goal rows) and ADR-0065 (TURN relay).
- Pass 3 probes found these:
  - Every browser test runs in Chromium only.
  - Firefox and Safari handle WebRTC and audio in their own ways.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
