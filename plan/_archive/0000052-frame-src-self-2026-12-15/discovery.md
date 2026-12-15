---
title: "Discovery - 0000052-frame-src-self"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000052-frame-src-self

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with thirty-nine shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 42` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.39.0`. `canvas-web` is at `0.24.0`.
- Constraining ADRs (unless superseded): ADR-0007 (sign-in), ADR-0017 (Content-Security-Policy), and ADR-0047 (backlog clearance rows).
- Pass 3 probes found these:
  - The policy's `frame-src` lists only the sign-in origin. Silent renewal ends its iframe on the page's own origin, which the policy blocks.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
