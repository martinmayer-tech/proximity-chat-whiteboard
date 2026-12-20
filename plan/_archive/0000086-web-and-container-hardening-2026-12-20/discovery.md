---
title: "Discovery - 0000086-web-and-container-hardening"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000086-web-and-container-hardening

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with sixty-eight shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, at origin/main cccf5e2 after PR 77` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.68.0`.
- Constraining ADRs: ADR-0004 (no Docker daemon here), ADR-0017 (CSP), ADR-0035 (build settings), ADR-0050, ADR-0080.
- A subagent mapped the web host, images, and CI. It found these facts:
  - `nginx.conf` already sends `frame-ancestors 'none'` as a header, and a test asserts it. That roadmap item needs no work.
  - An empty `VITE_SYNC_URL` builds a page whose CSP allows `ws://*:1234` and its siblings. Compose passes no sync URL.
  - No image pins a digest. The web image runs nginx as root.
  - Compose sets no `read_only`, `cap_drop`, or `no-new-privileges`.
  - `.github/dependabot.yml` is missing. Actions already pin commit SHAs.
  - Four `app-ci.yml` jobs lack `timeout-minutes`.
- Registry reads here: Docker Hub served `postgres` and `coturn` digests, then rate-limited. The ECR public mirror served `node` and `nginx-unprivileged`. The proxy refuses `quay.io`, so the Keycloak digest stays unread.
- Open backlog: 0000079, 0000080, 0000081, 0000088, 0000089. None serves this row. Left.
- Repo instructions: None.
