---
title: "Acceptance Evidence - 0000026-production-build-hardening"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000026-production-build-hardening

**Decision:** accepted by the agent. Unit, build, and browser runs verified every criterion. No critical or high security finding is open. The feature mitigates S-008, S-010, and S-1002.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new library. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. REQ-001 to REQ-003 each have tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 3 packages |
| Tests, clean clone | Pass. 116 unit and integration tests with 4 PostgreSQL tests skipped, and 27 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/canvas-web/src/test-req-001-csp-policy.test.ts`: AC-1 at line 15, AC-2 at line 29, AC-3 at line 36 |
| REQ-002 | `src/canvas-web/e2e/test-req-002-csp-board.spec.ts`: AC-1 at line 15, AC-2 at line 28. `src/canvas-web/src/test-req-002-frame-rule.test.ts`: AC-3 at line 5 |
| REQ-003 | `src/canvas-web/src/test-req-003-bundle-hooks.test.ts`: AC-1 at line 21. `src/canvas-web/e2e/test-req-003-no-test-hooks.spec.ts`: AC-2 at line 11, AC-3 at line 18 |

## Security

- No critical or high finding.
- Mitigated, low: no security headers (S-010), and test hooks in production builds (S-008, S-1002).
- Accepted, low: the port 1234 fallback with no sync URL (S-2601), and the meta tag order (S-2602).

## Execution evidence

- The built page under its policy drew the board, added a note, and synced it to a second built page. Neither page reported a violation.
- A build without `pixi.js/unsafe-eval` left the board canvas missing, so the test catches an eval need.
- A build without the dev guard kept `__board` in the bundle, and the bundle test failed.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 3 files under `docs/`, 5 in `src/canvas-web/docs/`, and ADR-0017 and ADR-0018.
- One inline cycle against `writing-standards.md`. It made no edit.
- Final `prose-check.mjs check` exit code: 0.
