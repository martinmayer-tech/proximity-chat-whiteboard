---
title: "Discovery - 0000070-short-lived-turn-credentials"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000070-short-lived-turn-credentials

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with fifty-five shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, based on origin/main 9d36647 after PR 61` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.55.0`. `sync-server` is at `0.28.0`. `canvas-web` is at `0.36.0`.
- Constraining ADRs (unless superseded): ADR-0009 (voice mesh), ADR-0022 (agent token secret), ADR-0061 (API on the sync origin), ADR-0065 (TURN relay).
- Probes found these:
  - `voice.ts` reads `VITE_ICE_SERVERS` at build time, so the TURN password ships in the bundle.
  - Compose runs coturn with `--lt-cred-mech` and a static user.
  - `sync-server` serves HTTP routes under `/api/v1/` with person sign-in and an origin allowlist.
- Open backlog: 0000070 serves this row. The agent pulls it in.
- Repo instructions: None.
