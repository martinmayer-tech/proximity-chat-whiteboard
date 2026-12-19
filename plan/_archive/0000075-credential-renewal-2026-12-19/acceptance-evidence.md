---
title: "Acceptance Evidence - 0000075-credential-renewal"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000075-credential-renewal

**Decision:** accepted by the agent. A relayed call kept its link past the first credential expiry, and new links opened with renewed credentials. No security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. Each criterion has a test named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. Lint, typecheck, and unit tests from a fresh clone |
| Tests, full suite | Pass. 348 unit tests, 9 skipped, and 53 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/canvas-web/src/test-req-001-credential-renewal.test.ts`: AC-1 at line 31, AC-2 at line 46, AC-3 at line 62 |
| REQ-002 | `src/canvas-web/e2e-turn/test-req-002-long-relay-call.spec.ts`: line 33. `src/canvas-web/src/test-req-002-long-relay-setup.test.ts`: line 7 |

## Security

- No finding.

## Execution evidence

- With renewal: the relay suite passed 2 of 2. The first link stayed connected for 75 seconds, and each of 3 pages held 2 relay links.
- With renewal off: the third page reached 1 link of 2, so the spec catches a missing renewal.
- coturn kept live allocations past expiry in both runs.

## Docs edit pass

- `prose-check.mjs check` exit 0. `docs-check.mjs ship` ok after 2 cycles for the word limit.
