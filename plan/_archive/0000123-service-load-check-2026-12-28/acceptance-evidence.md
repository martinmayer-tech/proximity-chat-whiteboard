---
title: "Acceptance Evidence - 0000123-service-load-check"
summary: "Checks, security findings, and execution evidence for 20 people in one space."
---
# Acceptance evidence - 0000123-service-load-check

**Decision:** accepted by the agent. 20 people hear each other for the whole check, the servers use a fraction of one core, and the review findings have fixes.

## Checks

| Check | Result |
|-------|--------|
| Library audit | no new version enters the lockfile |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 1454 passed in a clean clone, and 35 PostgreSQL tests skipped there |
| PostgreSQL | 466 `sync-server` tests passed with PostgreSQL 16 |
| E2E | 59 passed in the same clone |
| Mutation | CI runs it for every package but `sync-server`, which the nightly job covers |
| Archetype gates | none installed |
| Self-correction | 1 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1 | `src/proximity-client/load/main.ts` |
| REQ-001 | AC-2 | `src/proximity-client/load/test-req-001-limits.test.ts` |
| REQ-001 | AC-3 | `src/proximity-client/load/main.ts`, `src/proximity-client/load/test-req-001-readings.test.ts` |
| REQ-002 | AC-1 | `src/proximity-server/test/test-req-002-message-memory.test.ts` |
| REQ-002 | AC-2 | `src/proximity-client/test/test-req-006-voice.test.ts`, `src/proximity-server/test/test-req-004-audio-sweep.test.ts` |
| REQ-003 | AC-1 | `src/proximity-server/docs/sizing.md` |
| REQ-003 | AC-2 | `plan/current/security-report.md` |

## Security

The review found two problems, and both have a fix with tests. It found no way across apps and no way past a removal. One medium problem of row 91 stays open as backlog entry 0000125.

## Execution evidence

- `pnpm run load-check` started the real service and LiveKit, and 20 people talked through the SDK.
- The CI jobs `compose` and `shared-server` built their images from the second registry.
- The verification report holds each observation.

## Docs edit pass

The agent reviewed the changed docs inline, with no separate reader. `prose-check` and `docs-check` pass.
