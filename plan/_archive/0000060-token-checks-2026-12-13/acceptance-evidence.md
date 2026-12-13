---
title: "Acceptance Evidence - 0000060-token-checks"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000060-token-checks

**Decision:** accepted by the agent. Unit runs and three pass 3 probes verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. Each requirement has tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 266 unit and integration tests, PostgreSQL tests included, and 45 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/sync-server/test/test-req-001-revoke-mid-request.test.ts`: AC-1 at line 36, AC-2 at line 51 |
| REQ-002 | `src/sync-server/test/test-req-002-required-expiry.test.ts`: AC-1 at line 17, AC-2 at line 27 |
| REQ-003 | `src/sync-server/test/test-req-003-revoke-close.test.ts`: AC-1 at line 17 |
| REQ-004 | `src/sync-server/test/test-req-004-token-id-path.test.ts`: AC-1 at line 12, AC-2 at line 23 |

## Security

- No critical or high finding stays open.
- Accepted, low: a revoke between the second check and the edit still lets one write land (S-6001).
- Accepted, low: a revoke closes the whole agent socket (S-6002).

## Execution evidence

- The pass 3 probes now get 401 for a body sent after a revoke, 401 for a token with no `exp`, and socket close 4401. They got 201, 200, and 1000 before.
