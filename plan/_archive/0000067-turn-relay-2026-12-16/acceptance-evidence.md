---
title: "Acceptance Evidence - 0000067-turn-relay"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000067-turn-relay

**Decision:** accepted by the agent. The unit and relay runs verified both requirements. The relay-only page failed with no relay, so the policy blocks direct paths. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. Each requirement has tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 322 unit and integration tests, PostgreSQL tests included, and 58 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/canvas-web/src/test-req-001-relay-policy.test.ts`: AC-1 at line 24, AC-2 at line 29 |
| REQ-002 | `src/canvas-web/e2e-turn/test-req-002-relay-call.spec.ts`: AC-1 and AC-2 at line 21 |

## Security

- No critical or high finding stays open.
- Accepted, medium: a static TURN password suits test and private hosts only (S-6701, backlog 0000070).

## Execution evidence

- Both pages reported a `relay` path and received audio through coturn.
