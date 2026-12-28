---
title: "Discovery - 0000089-owner-edit-rate-cap"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000089-owner-edit-rate-cap

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with seventy-six shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, on origin/main after PR 103` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.78.0`.
- Constraining ADRs: ADR-0016 (4 MiB cap), ADR-0023 (20 calls per second per token), ADR-0083, ADR-0090 (person caps, which skip auth-off).
- Each agent edit copies the whole board, so its cost follows the board size.
- The agent measured `applyAgentEdit` alone. It took 0.9 ms at 4 KiB, 1.8 ms at 56 KiB, 20 ms at 878 KiB, and 59 ms at 5.7 MiB.
- One token at 20 calls a second on a board near 4 MiB therefore takes most of one processor core. A cap on calls alone can't fix that.
- A read of an unloaded board also decodes the whole stored state.
- Event streams go through the same call check on their upgrade. After that, each stream sends every note up to 10 times a second. Entry 0000111 now holds that gap.
- Repo instructions: None.
