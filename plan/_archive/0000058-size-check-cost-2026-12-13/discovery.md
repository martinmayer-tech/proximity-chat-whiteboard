---
title: "Discovery - 0000058-size-check-cost"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000058-size-check-cost

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with twenty-nine shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 31` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.29.0`. `sync-server` is at `0.19.0`.
- Constraining ADRs (unless superseded): ADR-0016 (size cap), ADR-0030 (weighted estimate), and ADR-0037 (third hunt rows).
- Pass 3 probes found these:
  - Past 3/4 of the cap, `createSizeCap` measures the real state on every update. One measure of a 3.7 MB board took 231 to 327 ms, so the event loop checks about 4 keystrokes a second.
  - One person typed at 20 keys a second on such a board. Edits on other boards then waited a median of 1.4 s, with a peak of 119 s.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
