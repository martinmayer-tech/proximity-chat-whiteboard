---
title: "Discovery - 0000045-startup-settings"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000045-startup-settings

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with twenty-six shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 28` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.26.0`. `sync-server` is at `0.17.0`, and `canvas-web` at `0.16.0`.
- Constraining ADRs (unless superseded): ADR-0007 (sign-in fails closed), ADR-0017 (built page settings), and ADR-0028 (hunt rows).
- Pass 2 probes found these:
  - An empty `PORT` coerces to 0, so `sync-server` listens on a random port.
  - An empty `HOST` passes as a string, so `sync-server` listens on every interface.
  - `z.url()` accepts `localhost:8080/realms/whiteboard` for `OIDC_ISSUER`. The server starts, and every token check then fails.
  - An issuer with a trailing slash builds the right key URL, but the exact `iss` check refuses every Keycloak token.
  - An empty `VITE_SYNC_URL` or `VITE_OIDC_CLIENT_ID` builds into the page as an empty string, because the page reads them with `??`.
  - The `canvas-web` Dockerfile has no `VITE_SYNC_URL` build argument, so an image can't point at another sync host.
- The settings parse sits inline in `src/sync-server/src/main.ts`, so no unit test reaches it.
- Open backlog: 0000033, 0000037 to 0000040, 0000047 to 0000054, and 0000056.
