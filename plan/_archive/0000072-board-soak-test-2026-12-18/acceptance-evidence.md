---
title: "Acceptance Evidence - 0000072-board-soak-test"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000072-board-soak-test

**Decision:** accepted by the agent. The soak ran 60 clients for 180 seconds against PostgreSQL. Notes converged, the server heap stayed steady, and every store landed. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. Each criterion has a test named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 346 unit and integration tests with PostgreSQL, the soak, and 51 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/sync-server/soak/board-soak.test.ts`: AC-1 at line 128, AC-2 at line 132, AC-3 at line 135. `src/sync-server/test/test-req-001-soak-settings.test.ts`: lines 6 to 36 |

## Security

- No critical or high finding stays open.
- Accepted, low: a UUID database name and an auth-off test server (S-7201, S-7202).

## Execution evidence

- `soak: clients=60 seconds=180 edits=5399 stores=18 failures=0 storedKiB=125`, with heap samples from 21.8 to 24.9 MiB.
- 100 clients for 60 seconds: 2,998 edits, 7 stores, 0 failures, heap from 22.9 to 24.1 MiB.

## Docs edit pass

- `prose-check.mjs check` exit 0 on 4 files. `docs-check.mjs ship` ok after 1 cycle.
