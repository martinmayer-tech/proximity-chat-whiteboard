---
title: "Acceptance Evidence - 0000037-offline-copy-per-account"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000037-offline-copy-per-account

**Decision:** accepted by the agent. Unit runs verified every criterion. The offline copy end-to-end test still passes with sign-in off. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. Each requirement has tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 290 unit and integration tests, PostgreSQL tests included, and 46 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/canvas-web/src/test-req-001-copy-name.test.ts`: AC-1 at line 5, AC-2 at line 15 |
| REQ-002 | `src/canvas-web/src/test-req-002-sign-out-clear.test.ts`: AC-1 at line 20, AC-2 at line 26 |

## Security

- No critical or high finding stays open.
- Accepted, low: a browser without a database list keeps copies of other boards under the account's name (S-3701).
- Accepted, low: sign-out drops unsynced edits (S-3702).

## Execution evidence

- The offline copy end-to-end test passes with sign-in off, so the board name copy still works.
