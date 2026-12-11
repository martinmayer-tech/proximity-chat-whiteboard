---
title: "ADR 0005: Board storage in PostgreSQL owned by sync-server"
summary: "sync-server owns board_documents and schema_migrations, migrates at start, and stores boards through the Hocuspocus database extension."
status: "accepted"
component: "sync-server"
version: "0.2.0"
---
# ADR-0005 - Board storage in PostgreSQL owned by sync-server

**Feature:** 0000002-board-persistence
**Decided by:** agent
**Date:** 2026-12-11T01:03:44Z

## Context

Boards live only in `sync-server` memory, so a restart loses every note. The north star fixes PostgreSQL 16 through `pg` and the Hocuspocus database extension. The schema change is additive. No table exists yet.

## Decision

- `sync-server` owns table `board_documents` (name text primary key, state bytea, updated_at timestamptz). It stores one encoded Yjs state per board name.
- `sync-server` owns table `schema_migrations`. Numbered SQL files apply at start under `pg_advisory_lock`.
- `@hocuspocus/extension-database` loads and stores state with `debounce` 2000 ms and `maxDebounce` 10000 ms.
- If `DATABASE_URL` is unset, the server keeps boards in memory and logs a warning. Unit tests and the e2e suite use this mode.
- If PostgreSQL is unreachable at start, the server logs an error and exits 1. Compose restarts it.
- Compose and CI run PostgreSQL with `trust` auth on a private network with no host port. The repo then holds no database password.
- The migration proposal is `src/sync-server/docs/migrations/proposed-create-board-documents.md`.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Store an update log per edit | Full history | More rows, needs compaction | History is out of scope |
| A migration tool such as node-pg-migrate | Mature | A new dependency for two tables | A small runner covers it |
| A dev password in Compose | Closer to production | A credential in the repo | Breaks the credential rule |
| Fail when `DATABASE_URL` is unset | One code path | Unit and e2e tests need a database | Memory mode keeps those tests fast |

## Affected Components

| Component | Impact |
|-----------|--------|
| sync-server | Owns both tables and the migration runner |

## Consequences

**Positive:**
- A board survives a restart.
- No credential sits in the repo.

**Negative:**
- A crash loses up to 10 s of edits on the server.
- `trust` auth suits only a private network. A deployed stack needs a secret.

**Risks:**
- Memory mode in production loses data. The warning line flags it.
