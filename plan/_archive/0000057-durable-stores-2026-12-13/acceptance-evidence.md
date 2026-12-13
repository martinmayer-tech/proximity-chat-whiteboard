---
title: "Acceptance Evidence - 0000057-durable-stores"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000057-durable-stores

**Decision:** accepted by the agent. Integration runs and real PostgreSQL probes verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. Each requirement has tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 249 unit and integration tests, PostgreSQL tests included, and 45 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/sync-server/test/test-req-001-store-retry.test.ts`: AC-1 at line 23, AC-2 at line 37 |
| REQ-002 | `src/sync-server/test/test-req-002-stop-result.test.ts`: AC-1 at line 10, AC-2 at line 26 |

## Security

- No critical or high finding stays open.
- Mitigated, high: a failed store lost on unload (S-5701).
- Mitigated, low: a stop in an outage exited 0 (S-5702).
- Accepted, low: a long outage holds boards in memory (S-5703).

## Execution evidence

- The outage probe blocked PostgreSQL during an edit and let the client leave after recovery. Before, the store held only k1. Now it holds k1 and k2.
- The stop probe stopped the server during an outage. It now exits 1 and logs `boards not stored` with the board name. Before, it exited 0.
