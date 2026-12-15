---
title: "Discovery - 0000047-token-name-format-chars"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000047-token-name-format-chars

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with forty-one shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 44` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.41.0`. `sync-server` is at `0.23.0`.
- Constraining ADRs (unless superseded): ADR-0022 (scoped agent tokens), ADR-0031 (awareness client ownership), and ADR-0047 (backlog clearance rows).
- Pass 3 probes found these:
  - An agent token name can hold bidi controls, zero-width characters, and lone surrogates. The name shows as the agent's presence name.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
