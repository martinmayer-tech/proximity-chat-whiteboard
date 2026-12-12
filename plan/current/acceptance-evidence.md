---
title: "Acceptance Evidence - 0000055-size-cap-estimate"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000055-size-cap-estimate

**Decision:** accepted by the agent. Unit runs on Yjs replicas and integration runs on real servers verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. REQ-001 and REQ-002 each have tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 205 unit and integration tests, PostgreSQL tests included, and 41 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/sync-server/test/test-req-001-weighted-estimate.test.ts`: AC-1 at line 33, AC-2 at line 60, AC-3 at line 82 |
| REQ-002 | `src/sync-server/test/test-req-002-full-board-message.test.ts`: AC-1 at line 27, AC-2 at line 38 |

## Security

- No critical or high finding stays open.
- Mitigated, high: scattered deletes passed the cap (S-5501).
- Mitigated, low: large offline copies could never upload (S-5502).
- Accepted, low: a message of up to the cap plus 64 KiB (S-5503).

## Execution evidence

- The pass 2 delete probe now reads 99823 bytes under a 100000-byte cap. Before, it read 304246.
- A client with a 1.5 MiB state now syncs 300 notes with no close. Before, it closed with 1009 sixteen times in 15 seconds.
- A race of two writers near the cap still refuses the second one.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 3 files under `docs/`, 2 in `src/sync-server/docs/`, and ADR-0030.
- One inline cycle against `writing-standards.md`. It cut `api-index.md` under its word limit.
- Final `prose-check.mjs check` exit code: 0.
