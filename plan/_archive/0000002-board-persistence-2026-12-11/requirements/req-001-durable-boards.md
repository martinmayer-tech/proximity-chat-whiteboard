---
title: "Requirement: REQ-001 - Durable boards"
summary: "sync-server stores each board in PostgreSQL and loads it after a restart."
status: "active"
version: "0.2.0"
---
# Requirement: REQ-001 - Durable boards

**Feature:** 0000002-board-persistence
**Source:** US-001
**Priority:** must-have

## User Story

As a person, I find my notes after the server restarts, so that work on a board lasts.

## Functional Requirements
- `sync-server` reads `DATABASE_URL` from the environment.
- With `DATABASE_URL` set, it applies each pending migration under `pg_advisory_lock`, then listens.
- Migration `0001-create-board-documents.sql` creates `board_documents` (name text primary key, state bytea not null, updated_at timestamptz not null).
- Table `schema_migrations` records each applied migration by id, so no migration runs twice.
- `@hocuspocus/extension-database` loads a board's state on first open and stores it after each change, with `debounce` 2000 ms and `maxDebounce` 10000 ms.
- A store upserts one row per board name and sets `updated_at`.
- A clean stop stores every open board before the process exits.
- If PostgreSQL is unreachable at start, it logs one JSON error line and exits 1.
- With `DATABASE_URL` unset, it keeps boards in memory and logs one JSON warning line.

## Acceptance Criteria
- [ ] AC-1: Board survives a restart
  - Given a server on a fresh database and a client that writes 3 notes to `board:alpha`
  - When the server stops cleanly and a new server starts on the same database
  - Then a new client on `board:alpha` lists the same 3 notes
- [ ] AC-2: Migrations run once
  - Given a fresh database
  - When the server starts twice in a row
  - Then `schema_migrations` holds one row for `0001` and `board_documents` exists
- [ ] AC-3: Database down at start
  - Given `DATABASE_URL` that points at a closed port
  - When the server process starts
  - Then it writes a JSON line with level 50 and exits with code 1

## Non-Functional Requirements
- A 500-note board loads from PostgreSQL to a new client within 1 s.
- A crash loses at most 10 s of edits.

## Dependencies
- pg 8.23.1, @types/pg 8.23.1, @hocuspocus/extension-database 4.10.0.
- PostgreSQL 16.

## Input Validation

- [ ] Input source: `DATABASE_URL` environment variable
- [ ] Allowed character pattern: a URL with scheme `postgres:` or `postgresql:`
- [ ] maximum length: 2048 characters
- [ ] Failure behaviour: log an error and exit 1
- [ ] Logging policy: never log the URL, only the host
