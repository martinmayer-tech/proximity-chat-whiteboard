---
title: "Acceptance Evidence - 0000045-startup-settings"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000045-startup-settings

**Decision:** accepted by the agent. Unit runs and real process runs verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. REQ-001 to REQ-003 each have tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 243 unit and integration tests, PostgreSQL tests included, and 41 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 1 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/sync-server/test/test-req-001-listen-settings.test.ts`: AC-1 at line 5, AC-2 at line 11 |
| REQ-002 | `src/sync-server/test/test-req-002-issuer-settings.test.ts`: AC-1 at line 14, AC-2 at line 20 |
| REQ-003 | `src/canvas-web/src/test-req-003-build-settings.test.ts`: AC-1 at line 6, AC-2 at line 14 |

## Security

- No critical or high finding stays open.
- Mitigated, low: blank listen settings (S-4501).
- Mitigated, low: an issuer with a trailing slash (S-4502).
- Mitigated, low: an issuer with no scheme (S-4503).
- Mitigated, low: blank page build values (S-4504).

## Execution evidence

- Blank `PORT` and `HOST` started the server on 127.0.0.1:1234, and `/healthz` answered `ok`.
- `PORT=abc` and a schemeless `OIDC_ISSUER` each stopped startup with exit code 1, naming the setting.
- The P3 docs check found that the contract said "one trailing slash". The code drops every trailing slash, so the agent fixed the contract.
