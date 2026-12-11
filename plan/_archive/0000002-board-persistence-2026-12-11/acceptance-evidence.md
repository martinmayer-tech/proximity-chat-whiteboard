---
title: "Acceptance Evidence - 0000002-board-persistence"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000002-board-persistence

**Decision:** accepted by the agent. The agent verified every runnable criterion. One CI criterion is not-verifiable in this session and runs on the PR. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. `pg` serves raw queries without knex, which the database prefer list allows. No avoided library is installed |
| Requirement coverage | Pass. REQ-001 to REQ-003 each have tests named by requirement id. Every criterion maps to a test or a verification row |
| Lint | Not configured. Backlog entry 0000014 still tracks it |
| Typecheck | Pass, 3 packages |
| Tests, clean clone | Pass. 51 unit and integration tests, with the 6 PostgreSQL tests run against PostgreSQL 16.15. 6 end-to-end tests. 57 in all, no skips |
| Baseline | No baseline failures existed, and none appeared |
| Build | Pass. The bundle warning stays on backlog entry 0000012 |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/sync-server/test/test-req-001-durable-boards.test.ts`, 4 tests: AC-1 to AC-3 and the 500-note load |
| REQ-002 | `src/canvas-web/e2e/test-req-002-offline-copy.spec.ts`, 2 tests: AC-1 and AC-2 |
| REQ-003 | `src/sync-server/test/test-req-003-stack-storage.test.ts`, 2 tests for AC-1. The `unit` and `compose` jobs in `.github/workflows/app-ci.yml` cover AC-2 |

## Security

- No critical or high finding.
- Open, medium: no size cap for a stored board (S-103). Backlog entry 0000016.
- Accepted, low: `trust` auth on the private Compose network (S-104), browser copies with no expiry (S-106), and the CI service port (S-109).
- Mitigated: parameterised queries (S-101), board name check before load (S-102), and a log with no URL (S-105).
- `pnpm audit` found no known vulnerabilities.

## Execution evidence

- A board survived a SIGTERM and restart against PostgreSQL. The stored row held 158 bytes for `board:smoke`, and the restarted server served the note back.
- Two starts on one database applied migration `0001` once.
- With PostgreSQL unreachable, the server exited 1 with a level 50 line and no connection string in its output.
- A 500-note board loaded from PostgreSQL in 99 ms, against a 1 s target.
- In Chromium, a reload with the sync socket cut showed both notes and the **Disconnected, retrying** banner. A note added offline reached a second browser after reconnect.
- `docker compose config` showed `postgres` with volume `pgdata`, no host port, and a healthcheck.
- Not-verifiable: REQ-003 AC-2, because the session cannot run GitHub Actions. The PR CI run covers it.
- Sync latency p95 in the clean-clone run was 190 ms, against the 500 ms target of 0000001.

## Search evidence

- No report named a missing program. `docker` exists as a client without a daemon socket, as ADR-0004 records. PostgreSQL 16 binaries exist at `/usr/lib/postgresql/16/bin`.

## Docs edit pass

- Changed docs: 8 files under `docs/`.
- One cycle by a fresh-context reviewer. It made 2 changes, in `docs/adr/0006-offline-copy-in-indexeddb.md` and `docs/quirks.md`.
- Final `prose-check.mjs check` exit code: 0.
