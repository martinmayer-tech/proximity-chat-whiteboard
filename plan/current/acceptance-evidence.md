---
title: "Acceptance Evidence - 0000030-agent-tokens"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000030-agent-tokens

**Decision:** accepted by the agent. Unit, store, HTTP, and WebSocket runs verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new library. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. REQ-001 to REQ-004 each have tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 3 packages |
| Tests, clean clone | Pass. 152 unit and integration tests, PostgreSQL tests included, and 38 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/sync-server/test/test-req-001-token-rules.test.ts`: AC-1 at line 20, AC-2 at line 34, AC-3 at line 50 |
| REQ-002 | `src/sync-server/test/test-req-002-token-store.test.ts`: AC-1 at line 25, AC-2 at line 41, AC-3 at line 52, for both stores |
| REQ-003 | `src/sync-server/test/test-req-003-token-routes.test.ts`: AC-1 at line 50, AC-2 at line 69, AC-3 at line 92 |
| REQ-004 | `src/sync-server/test/test-req-004-agent-connections.test.ts`: AC-1 at line 86, AC-2 at line 101, AC-3 at line 118 |

## Security

- No critical or high finding.
- Mitigated, medium: algorithm confusion (S-3001), read tokens that edit (S-3002), and cross-owner records (S-3003).
- Accepted, medium: the signing secret (S-3004).
- Mitigated, low: tokens in logs and caches (S-3005), large requests (S-3006), and browser calls (S-3007).
- Accepted, low: the shared `anonymous` owner (S-3008) and connections past expiry (S-3009).

## Execution evidence

- A person issued a write token for `alpha`. An agent opened `board:alpha` with it, and its note reached the person.
- The same token met `unauthorised` on `board:beta`.
- A read token received the board, and its edit never reached the person.
- A revoke closed the agent's connection with `token-revoked` in 2 ms, and the next connection met `unauthorised`.
- Migration `0002` applied once on a fresh PostgreSQL 16 database.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 3 files under `docs/`, 6 in `src/sync-server/docs/`, `openapi.yaml`, the migration proposal, and ADR-0022.
- One inline cycle against `writing-standards.md`. It shortened two index rows.
- Final `prose-check.mjs check` exit code: 0.
