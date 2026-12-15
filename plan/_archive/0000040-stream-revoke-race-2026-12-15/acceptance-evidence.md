---
title: "Acceptance Evidence - 0000040-stream-revoke-race"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000040-stream-revoke-race

**Decision:** accepted by the agent. Integration runs verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. Each requirement has tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 298 unit and integration tests, PostgreSQL tests included, and 46 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/sync-server/test/test-req-001-stream-recheck.test.ts`: AC-1 at line 36, AC-2 at line 50 |

## Security

- No critical or high finding stays open.
- Accepted, low: the Hocuspocus WebSocket keeps a short check window (S-4001).

## Execution evidence

- Before the fix, a stream that opened during a revoke stayed open past 1 s. After it, the stream closes with 4401.
