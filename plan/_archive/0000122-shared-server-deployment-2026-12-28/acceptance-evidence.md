---
title: "Acceptance Evidence - 0000122-shared-server-deployment"
summary: "Checks, security findings, and execution evidence for the service on a shared server."
---
# Acceptance evidence - 0000122-shared-server-deployment

**Decision:** accepted by the agent. The production files run beside a stub of the other app in CI, and the guide names what only the real server can show.

## Checks

| Check | Result |
|-------|--------|
| Library audit | no new version enters the lockfile |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 1392 passed in a clean clone, and 35 PostgreSQL tests skipped there |
| PostgreSQL | 466 `sync-server` tests passed with PostgreSQL 16 |
| E2E | 59 passed in the same clone |
| Mutation | CI runs it for every package but `sync-server`, which the nightly job covers |
| Archetype gates | none installed |
| Self-correction | 1 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1 | `deploy/shared-server/rehearsal/stays-up.sh`, `src/sync-server/test/test-req-001-shared-server.test.ts` |
| REQ-001 | AC-2 | `deploy/shared-server/rehearsal/through-caddy.rehearsal.ts` |
| REQ-001 | AC-3 | `deploy/shared-server/rehearsal/relay.rehearsal.ts`, `deploy/shared-server/rehearsal/no-allow-rule.rehearsal.ts` |
| REQ-002 | AC-1 | `deploy/shared-server/rehearsal/keycloak-twice.sh`, `src/sync-server/test/test-req-002-setup-keycloak.test.ts` |
| REQ-002 | AC-2 | `deploy/shared-server/rehearsal/through-caddy.rehearsal.ts` |

## Security

The review found one medium and four low problems. The agent fixed the four low ones. The medium one stays open as backlog entry 0000125, and the guide names it.

## Execution evidence

- The `shared-server` job started both stacks in Docker, and two people talked through them.
- The agent applied the five Event Storming edits to a copy of that repository.
- The verification report holds each observation.

## Docs edit pass

The agent reviewed the changed docs inline, with no separate reader. `prose-check` and `docs-check` pass.
