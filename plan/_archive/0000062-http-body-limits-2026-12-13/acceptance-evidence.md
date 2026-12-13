---
title: "Acceptance Evidence - 0000062-http-body-limits"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000062-http-body-limits

**Decision:** accepted by the agent. Unit runs and the pass 3 probe verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. Each requirement has tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 278 unit and integration tests, PostgreSQL tests included, and 45 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/sync-server/test/test-req-001-oversized-body.test.ts`: AC-1 at line 47, AC-2 at line 62 |
| REQ-002 | `src/sync-server/test/test-req-002-text-unit.test.ts`: AC-1 at line 24, AC-2 at line 32 |

## Security

- No critical or high finding stays open.
- Accepted, low: the server reads up to 1 MiB before it answers 413 (S-6201).
- Accepted, low: a body past 1 MiB still resets (S-6202).

## Execution evidence

- The pass 3 probe now gets 413 for 1 MB and 20 KB bodies. A 5 MB body gets a reset after 1 MiB, as ADR-0044 sets.
