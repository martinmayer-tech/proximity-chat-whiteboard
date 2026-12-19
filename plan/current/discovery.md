---
title: "Discovery - 0000075-credential-renewal"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000075-credential-renewal

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with fifty-nine shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, at origin/main c390155 after PR 66` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.59.0`. `canvas-web` is at `0.39.0`.
- Constraining ADRs (unless superseded): ADR-0065 (TURN relay), ADR-0069 (short-lived credentials), ADR-0072 (fifth goal rows), ADR-0073 (relay TLS).
- Probes found these:
  - `GET /api/v1/turn-credentials` already returns `expiresAt`.
  - `turnSource` drops `expiresAt` and returns only the servers.
  - `VoiceMesh` fetches servers once per join and never again.
  - The relay suite keeps the default TTL of 3600 seconds, so no test call outlives its credential.
- Open backlog: none.
- Repo instructions: None.
