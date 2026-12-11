# Design - 0000002-board-persistence

## Feature
- Problem: boards live only in server memory, so a `sync-server` restart loses every note.
- Adoption mode: existing (signal: `src/` holds three components and one archived run)
- Feature ID: 0000002-board-persistence
- Discovery: see `plan/current/discovery.md` (raw discovery findings. Do not embed them here. This document records confirmed decisions only)
- Version: 0.2.0 (new capability, minor bump)

## Product Layer
- User stories:
  - US-001: As a person, I find my notes after the server restarts, so that work on a board lasts.
  - US-002: As a person, I see the last notes of a board while offline, so that an outage does not hide my work.
  - US-003: As a developer, I start PostgreSQL with the stack and CI tests against it, so that persistence stays tested.
- Acceptance criteria confirmed: 5 (see `plan/current/feature-brief.md`)
- Constraints: the north-star Limits table fixes PostgreSQL 16, `pg`, the Hocuspocus database extension, and y-indexeddb.
- Integrations: PostgreSQL 16 only.

## Architecture Layer
- Latency target: a 500-note board loads from PostgreSQL to a new client within 1 s.
- Durability target: a clean stop stores every edit. A crash loses at most 10 s of edits (`maxDebounce`).
- Availability target: deferred. A local stack has no SLO.
- Security: no sign-in until 0000003-oidc-sign-in. `DATABASE_URL` comes from the environment and never from the repo. Compose and CI run PostgreSQL with `trust` auth on a private network with no host port. The connection string carries no password. Data class: internal.
- Data privacy: no regulated data. The table stores Yjs updates of free text.
- Observability: `sync-server` logs migration runs, a missing `DATABASE_URL` warning, and store errors as JSON lines.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged, plus PostgreSQL 16 through `pg` and y-indexeddb in the browser.
- Components:
  - `sync-server`: owns table `board_documents` (name text primary key, state bytea, updated_at timestamptz) and table `schema_migrations`. Runs numbered SQL migrations at start under an advisory lock. Loads and stores documents through `@hocuspocus/extension-database`.
  - `canvas-web`: keeps an `IndexeddbPersistence` copy keyed by board name.
  - `board-model`: unchanged.
- Data ownership: `sync-server` owns both tables. `canvas-web` owns its browser IndexedDB store.
- Start-up: with `DATABASE_URL` set, the server migrates, then listens. If PostgreSQL is unreachable, it logs an error and exits 1. With no `DATABASE_URL`, it keeps boards in memory and logs a warning.
- Dependency order: `sync-server` storage, then `canvas-web` offline copy, then Compose and CI.
- Deployment: Compose adds service `postgres` (postgres:16-alpine) with named volume `pgdata` and a `pg_isready` healthcheck. `sync-server` depends on a healthy `postgres`.
- API versioning: not applicable.

## Component Paths
- src/board-model/
- src/sync-server/
- src/canvas-web/
- docs/
- plan/
- .github/workflows/
- product.yml
- package.json
- pnpm-lock.yaml
- docker-compose.yml

## Scope
- In: the two tables and the migration runner, the database extension, the IndexedDB copy, PostgreSQL in Compose and CI.
- Out: backups, document history, note deletion, offline page load with the web server down.
- Deferred: a document size cap (S-005 of 0000001).

## Assumptions
- GitHub-hosted runners start a `postgres:16` service container - impact if wrong: CI installs PostgreSQL from apt.
- `page.routeWebSocket` can block the sync socket in Playwright 1.66 - impact if wrong: the offline test stops the sync-server instead.

## Risks
- No Docker daemon in the session. Likelihood high, impact medium. Mitigation: run PostgreSQL 16 from host binaries as user `postgres` for local integration tests (ADR-0004).
- Concurrent first starts race on migrations. Likelihood low, impact medium. Mitigation: `pg_advisory_lock` around the runner.
- IndexedDB state from an old schema merges into a live board. Likelihood low, impact low. Mitigation: `board-model` validates notes on read.

## Dependencies
- Upstream: 0000001-shared-canvas-skeleton.
- Downstream: every later roadmap row.
- Approved dependencies: pg 8.23.1, @hocuspocus/extension-database 4.10.0, y-indexeddb 9.0.12.
- Approved tool dependencies: @types/pg 8.23.1.
- Build target note: local checks use host PostgreSQL binaries and CI uses a service container (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - durable-boards | ravintio-implement | Server storage with integration tests against PostgreSQL |
| REQ-002 - offline-copy | ravintio-implement | Browser behaviour with a Playwright test |
| REQ-003 - stack-storage | ravintio-implement | Compose and workflow files with a CI run |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 11 Dec 2026 @ 01:02 AM UTC
