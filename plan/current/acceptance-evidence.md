---
title: "Acceptance Evidence - 0000070-short-lived-turn-credentials"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000070-short-lived-turn-credentials

**Decision:** accepted by the agent. Server, unit, and relay runs verified all three requirements. The page build holds no TURN password. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. Each requirement has tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 331 unit and integration tests with 9 skipped, and 51 end-to-end tests |
| Relay suite | Pass against local coturn 4.6. CI runs it again |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/sync-server/test/test-req-001-turn-credentials.test.ts`: AC-1 at lines 21 and 29, AC-2 at lines 47 and 68 |
| REQ-002 | `src/canvas-web/src/test-req-002-turn-fetch.test.ts`: AC-1 at lines 33 and 43, AC-2 at lines 37 and 53 |
| REQ-003 | `src/canvas-web/src/test-req-003-relay-secret.test.ts`: lines 7 and 15. `src/canvas-web/e2e-turn/test-req-002-relay-call.spec.ts`: line 21 |

## Security

- No critical or high finding stays open.
- Resolved, medium: the static TURN password is gone (S-6701).
- Accepted, low: shared credentials until expiry, open route with auth off, secret on the coturn command line, and no rate cap (S-7001 to S-7004).

## Execution evidence

- Both relay-only pages connected through coturn with minted credentials.
- coturn with another secret refused them, and the suite failed.

## Docs edit pass

- `prose-check.mjs check` exit 0 on 9 files. `docs-check.mjs ship` ok after 4 cycles for word and sentence limits.
