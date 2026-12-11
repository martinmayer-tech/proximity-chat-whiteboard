---
title: "Risk Register - Board persistence"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.2.0"
---
# Risk Register - Board persistence

**Feature:** 0000002-board-persistence
**Version:** 0.2.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | The session has no Docker daemon to start PostgreSQL | high | medium | Run PostgreSQL 16 host binaries as user `postgres` for local tests | open |
| R-002 | technical | Two servers start at once and race on migrations | low | medium | Hold `pg_advisory_lock` while the runner applies migrations | open |
| R-003 | technical | A crash drops edits that the debounce has not stored | medium | low | `maxDebounce` of 10 s bounds the loss. The browser copy merges on reconnect | accepted |
| R-004 | security | A client grows a stored board without limit | medium | medium | The 1 MiB payload cap limits each message. A size cap is deferred | accepted |
| R-005 | security | A database password lands in the repo | low | high | Compose and CI use `trust` auth on a private network with no host port | open |
| R-006 | technical | An old IndexedDB copy merges bad notes into a live board | low | low | `listNotes` validates each note and skips malformed ones | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | GitHub-hosted runners start a `postgres:16` service container | CI installs PostgreSQL from apt | open |
| A-002 | `page.routeWebSocket` blocks the sync socket in Playwright 1.66 | The offline test stops the sync-server instead | open |
