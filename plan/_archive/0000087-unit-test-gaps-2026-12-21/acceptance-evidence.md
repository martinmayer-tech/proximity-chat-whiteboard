---
title: "Acceptance Evidence - 0000087-unit-test-gaps"
summary: "Checks, security findings, and execution evidence for unit test gaps."
---
# Acceptance evidence - 0000087-unit-test-gaps

**Decision:** accepted by the agent. Page, server startup, and agent startup paths now have unit tests, and the coverage floors rose.

## Checks

| Check | Result |
|-------|--------|
| Library audit | no dependency change |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 528 passed in a clean clone, 10 PostgreSQL tests skipped |
| E2E | 53 passed in a clean clone |
| Mutation | `agent-mcp` 76.21%, floor raised to 76 |
| Archetype gates | none installed |
| Self-correction | 1 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1, AC-2 | `src/canvas-web/src/test-req-001-page-auth.test.ts`, `src/canvas-web/src/test-req-001-page-sync.test.ts` |
| REQ-002 | AC-1 | `src/sync-server/test/test-req-002-startup.test.ts` |
| REQ-002 | AC-2, AC-3 | `src/agent-mcp/test/test-req-002-run.test.ts` |

## Security

No critical or high finding. A review of the startup extraction found the same auth, origin, and TURN logic.

## Execution evidence

- Coverage runs put `auth.ts`, `sync.ts`, and `startup.ts` at 100%.
- `git status` showed no source change after the in-place mutation run.

## Docs edit pass

3 changed docs, 1 cycle, 0 changes, prose-check exit 0.
