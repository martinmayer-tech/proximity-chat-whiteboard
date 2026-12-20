---
title: "Discovery - 0000078-trusted-relay-certificate"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000078-trusted-relay-certificate

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with sixty-two shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, at origin/main 66a8ae0 after PR 70` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.62.0`.
- Constraining ADRs: ADR-0073 (relay TLS), ADR-0076 (sixth goal rows).
- Probes found these:
  - `playwright.turn.config.ts` adds `--ignore-certificate-errors` on the TLS run.
  - The `e2e` job in `app-ci.yml` makes a self-signed certificate for 127.0.0.1 and mounts it into coturn.
  - This host has coturn 4.6.1, OpenSSL, and NSS `certutil`, so a local TLS run can check the chain.
- Open backlog: 0000079, 0000080, 0000081. None serves this row. Left.
- Repo instructions: None.
