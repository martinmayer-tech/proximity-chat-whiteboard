---
title: "Discovery - 0000030-agent-tokens"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000030-agent-tokens

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with fifteen shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 16` |
| Skills inbox | `empty` |
| Track | `standard` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.15.0`. `sync-server` is at `0.11.0`.
- Prior features (`plan/_archive/`): 0000001 to 0000007, and 0000022 to 0000029.
- Constraining ADRs (unless superseded): ADR-0005 (PostgreSQL store), ADR-0007 (sign-in and token checks), and ADR-0016 (size cap).
- Component / data-ownership map (`docs/`): `sync-server` owns `board_documents` and `schema_migrations`. It is the only server.
- The north star fixes the access layer: scoped tokens that can be revoked, an API under `/api/v1`, `agent-mcp`, and jose for server tokens.
- `sync-server` checks Keycloak access tokens with jose (RS256, remote key set) in `onAuthenticate`. `AUTH_DISABLED=true` admits everyone as `anonymous`.
- `sync-server` serves HTTP through the Hocuspocus `onRequest` hook. Today it answers only `GET /healthz`.
- Hocuspocus 4.10 lets `onAuthenticate` set `connectionConfig.readOnly`, and each `Connection` has `close({ code, reason })`.
- Migrations live in `src/sync-server/migrations/` and run in order under an advisory lock. The next number is `0002`.
- No OpenAPI spec exists yet, because no HTTP API exists beyond the health check.
- CI runs the PostgreSQL tests against a `postgres:16` service through `TEST_DATABASE_URL`. The build session has PostgreSQL 16 programs installed.
