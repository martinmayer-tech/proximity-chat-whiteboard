---
title: "Discovery - 0000123-service-load-check"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000123-service-load-check

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with eighty-four shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, on origin/main after PR 112` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.86.0`.
- Constraining ADRs: ADR-0100 (one service), ADR-0102 (nearest 20 voices), and ADR-0104 (the shared server).
- `livekit-check` brings 20 voices to one listener, but only one page listens.
- A security review of the whole service found that kept messages have no total limit, so one person could fill the memory.
- The same review found that a listener takes every audio track that one speaker publishes.
- A review measured 20 people who move 20 times a second at under 4% of one core, with no audio.
- Repo instructions: None.
