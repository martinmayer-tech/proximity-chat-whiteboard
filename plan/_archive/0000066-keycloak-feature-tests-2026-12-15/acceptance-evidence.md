---
title: "Acceptance Evidence - 0000066-keycloak-feature-tests"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000066-keycloak-feature-tests

**Decision:** accepted by the agent. The Keycloak runs verified each requirement. The suite passed three times in a row. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. Each requirement has tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 320 unit and integration tests, PostgreSQL tests included, and 57 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/canvas-web/e2e-auth/test-req-001-token-panel.spec.ts`: AC-1 and AC-2 at line 6 |
| REQ-002 | `src/canvas-web/e2e-auth/test-req-002-offline-copy.spec.ts`: AC-1 and AC-2 at line 9 |
| REQ-003 | `src/canvas-web/e2e-auth/test-req-003-signed-in-voice.spec.ts`: AC-1 and AC-2 at line 29 |

## Security

- No critical or high finding stays open.
- Accepted, low: test credentials live in memory for one run (S-6601).

## Execution evidence

- A token issued through a real sign-in read the board, and the API refused it after revoke.
