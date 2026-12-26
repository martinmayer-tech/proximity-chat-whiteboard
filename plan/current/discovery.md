---
title: "Discovery - 0000091-audit-fixes"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000091-audit-fixes

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with seventy shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, at 4a06ac0, from origin/main e319a3f after PR 89` |
| Skills inbox | `empty` |
| Track | `standard` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.70.0`.
- Constraining ADRs: ADR-0083 (token expiry), ADR-0085 (rebuild budget), ADR-0078 (history reset), ADR-0053 (revoke), ADR-0065 (relay).
- Nine read-only audits ran on 2026-12-26. The agent read the code for the token, voice, and relay findings.
- The realm sets `accessTokenLifespan` to 300, so the row 66 change drops voice every 5 minutes.
- Hocuspocus 4 has an `onTokenSync` hook and a provider `sendToken` call.
- Open backlog: 0000079, 0000080, 0000081, 0000088, 0000089. None joins this row.
- Repo instructions: None.
