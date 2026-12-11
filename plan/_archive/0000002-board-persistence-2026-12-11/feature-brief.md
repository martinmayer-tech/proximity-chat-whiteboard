---
title: "Feature Brief - Board persistence"
summary: "Boards survive a server restart in PostgreSQL and show offline from IndexedDB."
status: "approved"
version: "0.1.0"
---
# Feature Brief - Board persistence

**Feature ID:** 0000002-board-persistence

## Business Goal

People lose every note when `sync-server` restarts, because boards live in memory. This feature stores each board in PostgreSQL and keeps a copy in the browser. A board then survives a restart, and a page shows its notes while the server is unreachable.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Durable boards | As a person, I find my notes after the server restarts, so that work on a board lasts | must-have | 1 |
| Offline copy | As a person, I see the last notes of a board while the server is unreachable, so that an outage does not hide my work | must-have | 1 |
| Stack with storage | As a developer, I start PostgreSQL with the stack and CI tests against it, so that persistence stays tested | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| `sync-server` | microservice | existing | Loads and stores each board document in PostgreSQL |
| `canvas-web` | microfrontend | existing | Keeps a copy of each board in IndexedDB |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| PostgreSQL table `board_documents` | `sync-server` | none |
| IndexedDB database per board name | `canvas-web` | none, browser-local |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| `sync-server` | PostgreSQL 16 | `pg` pool | `DATABASE_URL` |

## Stack

| Concern | Decision |
|---------|----------|
| Language | TypeScript |
| Runtime | Node.js 22 |
| Framework | Hocuspocus 4.10 with `@hocuspocus/extension-database` |
| Frontend | React 19, y-indexeddb |
| Database | PostgreSQL 16 |
| ORM | none, `pg` with plain SQL |
| Testing | Vitest, Playwright |
| IaC | none |
| Cloud | none |
| Compute | Docker Compose |
| CI | GitHub Actions |
| Build target | docker |

## Scope Boundaries

### In Scope
- The `board_documents` table, its migration, and a start-time migration runner.
- Load and store of board documents through the Hocuspocus database extension.
- IndexedDB copy of each board in `canvas-web`.
- PostgreSQL in Compose and in CI.

### Out of Scope
- Backups, document history, and note deletion.
- Offline page load with the web server down.

### Deferred
- A document size cap (S-005 of 0000001). Until it ships, one client can grow a stored board without limit.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Durability | A clean stop stores every edit. A crash loses at most 10 s of edits | Integration test with stop and restart |
| Latency | A 500-note board reaches a new client within 1 s from PostgreSQL | Integration test timing |
| Security | No database credential in the repo. PostgreSQL publishes no host port | Compose review in P3 |

## Scenario Paths

**Happy path:**

> A person adds notes, the server restarts, and the board shows the same notes on reload.

**First-run path:**

> An empty database gets its table on the first start. A new board name starts empty.

**Error / sad path:**

> If PostgreSQL is down at start, `sync-server` logs an error line and exits non-zero, so Compose restarts it.

**Cross-session continuity:**

> Edits since the last store live in server memory for up to 10 s. The browser keeps its own copy and merges it on reconnect.

## Acceptance Criteria

- [ ] Notes written before a `sync-server` restart read back after it.
- [ ] The first start creates the table. A second start applies no migration twice.
- [ ] With PostgreSQL down at start, the server logs an error and exits non-zero.
- [ ] A page shows the last notes of a board while the server is unreachable.
- [ ] Compose starts PostgreSQL with a named volume, and CI runs the suites against PostgreSQL 16.
