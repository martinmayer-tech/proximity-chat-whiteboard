---
title: "Acceptance Evidence - 0000004-live-named-cursors"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000004-live-named-cursors

**Decision:** accepted by the agent. The agent verified every criterion that a run can show. One timing criterion is not-verifiable in a browser run, and an integration test measures it. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new library |
| Requirement coverage | Pass. REQ-001 to REQ-003 each have tests named by requirement id. Every criterion maps to a test |
| Lint | Not configured. Backlog entry 0000014 still tracks it |
| Typecheck | Pass, 3 packages |
| Tests, clean clone | Pass. 76 unit and integration tests, with PostgreSQL. 9 end-to-end tests, and 3 sign-in tests against Keycloak. 88 in all, no skips |
| Baseline | No baseline failures existed, and none appeared |
| Build | Pass. The bundle warning stays on backlog entry 0000012 |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 1. The size check counted characters, not bytes |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/board-model/test/test-req-001-presence-schema.test.ts`, 8 tests: AC-1 to AC-3, `readPresence`, and colour contrast |
| REQ-002 | `src/sync-server/test/test-req-002-stamped-presence.test.ts`, 6 tests: AC-1, AC-2 twice, AC-3, anonymous ids, and removal on disconnect |
| REQ-003 | `src/canvas-web/src/test-req-003-live-cursors.test.ts` for AC-3. `e2e/test-req-003-live-cursors.spec.ts` for AC-1 and AC-2. `e2e-auth/test-req-003-signed-in-cursors.spec.ts` for AC-1 with two signed-in people |

## Security

- No critical or high finding.
- Open, medium: no per-connection rate cap on awareness updates (S-401). Backlog entry 0000018 tracks it.
- Accepted: peers on a board see each other's names and cursors (S-405).
- Mitigated: server stamping of names and client ids (S-402), text-only labels (S-403), field and size checks (S-404), and guarded removals (S-406).
- `pnpm audit` found no known vulnerabilities.

## Execution evidence

- Two signed-in people in Chromium each saw the other's cursor with the Keycloak name and a fixed colour.
- After a zoom, the remote cursor stayed on its world point.
- A Node.js client with a real token claimed another person's name. Peers saw the token's own name.
- A malformed cursor and an oversized state never reached peers. The log held one `presence-dropped` line for each, and no names.
- A pointer leave and a closed client each removed the cursor within 400 ms.
- 100 fast pointer moves sent 17.8 frames per second.
- Not-verifiable: REQ-002 AC-3, because a browser run can't time the relay alone. The integration test measures it.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 28 files under `docs/` and the component `docs/` folders.
- One cycle by a fresh-context reviewer. It made 14 changes in 9 files and found the byte-count defect.
- Final `prose-check.mjs check` exit code: 0.
