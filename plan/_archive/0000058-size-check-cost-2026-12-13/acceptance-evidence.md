---
title: "Acceptance Evidence - 0000058-size-check-cost"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000058-size-check-cost

**Decision:** accepted by the agent. Unit runs and the pass 3 probes verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. Each requirement has tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 251 unit and integration tests, PostgreSQL tests included, and 45 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/sync-server/test/test-req-001-measure-rarely.test.ts`: AC-1 at line 36, AC-2 at line 51 |

## Security

- No critical or high finding stays open.
- Mitigated, high: one typist stalled the server (S-5801).
- Accepted, low: measures each update within a few updates of the cap (S-5802).

## Execution evidence

- The benchmark on a 3.7 MB board fell from 231 ms to 4.2 ms per keystroke check.
- The stall probe typed 20 keys a second on a large board. Edits on other boards took a median of 1 ms. Before, they took 1,359 ms.
