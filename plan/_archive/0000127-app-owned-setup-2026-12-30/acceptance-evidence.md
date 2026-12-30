---
title: "Acceptance Evidence - 0000127-app-owned-setup"
summary: "Checks, security findings, and execution evidence for the guides."
---
# Acceptance evidence - 0000127-app-owned-setup

**Decision:** accepted by the agent. The guides explain the service and leave the Keycloak setup to the app's repository.

## Checks

| Check | Result |
|-------|--------|
| Library audit | no dependency change |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 1468 passed in a clean clone, and 35 PostgreSQL tests skipped there |
| PostgreSQL | not run here, because no server code changes |
| E2E | 59 passed in the same clone |
| Mutation | CI runs it for every package but `sync-server`, which the nightly job covers |
| Archetype gates | none installed |
| Self-correction | 1 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1 | `src/sync-server/test/test-req-001-shared-server.test.ts` |
| REQ-001 | AC-2 | `src/sync-server/test/test-req-001-shared-server.test.ts` |
| REQ-002 | AC-1 | `src/sync-server/test/test-req-001-shared-server.test.ts` |

## Security

No code changes. The guides hold no secret, and open no new port.

## Execution evidence

- The four new tests failed before the guides changed, and pass now.
- The verification report holds each observation.

## Docs edit pass

The agent reviewed the changed docs inline, with no separate reader. `prose-check` and `docs-check` pass.
