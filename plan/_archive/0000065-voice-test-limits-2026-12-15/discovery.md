---
title: "Discovery - 0000065-voice-test-limits"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000065-voice-test-limits

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with thirty-seven shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 40` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.37.0`. `canvas-web` is at `0.22.0`.
- Constraining ADRs (unless superseded): ADR-0010 (positional voice), ADR-0011 (hearing range), ADR-0040 (timing checks), and ADR-0047 (backlog clearance rows).
- Pass 3 probes found these:
  - The zoom level check read 1.18 dB and 1.02 dB against a 1 dB limit on PR 40.
  - The range link check took 3.4 s against a 3 s limit on the same run.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
