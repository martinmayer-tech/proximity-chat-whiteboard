---
title: "Discovery - 0000056-timing-checks"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000056-timing-checks

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with thirty shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 32` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.30.0`. `canvas-web` is at `0.18.0`.
- Constraining ADRs (unless superseded): ADR-0010 (positional voices), ADR-0011 (hearing radius), ADR-0015 (link cap), and ADR-0037 (third hunt rows).
- Pass 3 probes found these:
  - Three `canvas-web` unit tests time a cold loop once against a fixed limit: spatial mapping, range rules, and the link cap rule.
  - The spatial mapping test failed CI on PR 31 at 1.8 µs and on PR 32 at 1.4 µs, against a 1 µs limit. The range rules test failed on PR 27 at 1.09 µs. Each re-run passed.
  - Backlog entry 0000056 suggests a warm-up and the best of several rounds, with the same limits.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
