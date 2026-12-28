---
title: "Discovery - 0000114-proximity-model"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000114-proximity-model

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with eighty shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, on origin/main after PR 108` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.82.0`.
- Constraining ADRs: ADR-0010 (audio placement), ADR-0011 (hearing radius), ADR-0015 (link cap), ADR-0100 (the service).
- `range.ts` and `spatial.ts` in `canvas-web` hold pure functions. Only `voice.ts` calls them.
- The numbers 300, 1500, 2000, and 2400 are constants there.
- The pairing of direct links in `meshLinks` goes away in row 90, so it stays in `canvas-web`.
- The Dockerfile of `canvas-web` copies each workspace package that it needs by name.
- Repo instructions: None.
