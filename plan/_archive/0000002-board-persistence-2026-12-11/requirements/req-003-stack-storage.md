---
title: "Requirement: REQ-003 - Stack with storage"
summary: "Compose and CI run PostgreSQL 16 for sync-server."
status: "active"
version: "0.2.0"
---
# Requirement: REQ-003 - Stack with storage

**Feature:** 0000002-board-persistence
**Source:** US-003
**Priority:** must-have

## User Story

As a developer, I start PostgreSQL with the stack and CI tests against it, so that persistence stays tested.

## Functional Requirements
- Compose adds service `postgres` from `postgres:16-alpine` with named volume `pgdata`.
- The `postgres` service publishes no host port and uses `trust` auth on the Compose network.
- A `pg_isready` healthcheck gates `sync-server`, which gets `DATABASE_URL` from Compose.
- The CI unit job runs a `postgres:16` service and passes `DATABASE_URL` to the tests.
- The CI compose job checks that a board survives a `sync-server` restart.

## Acceptance Criteria
- [ ] AC-1: Compose starts storage
  - Given the Compose file
  - When `docker compose config` runs
  - Then it lists `postgres` with volume `pgdata`, no published port, and a healthcheck
- [ ] AC-2: CI uses PostgreSQL
  - Given a pull request
  - When the app workflow runs
  - Then the integration tests run against PostgreSQL 16 and pass

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: none, configuration only
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: not applicable
- [ ] Logging policy: not applicable
