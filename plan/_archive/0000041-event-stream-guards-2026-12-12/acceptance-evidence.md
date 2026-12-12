---
title: "Acceptance Evidence - 0000041-event-stream-guards"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000041-event-stream-guards

**Decision:** accepted by the agent. Integration runs on a real server and PostgreSQL verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. REQ-001 to REQ-004 each have tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 200 unit and integration tests, PostgreSQL tests included, and 41 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/sync-server/test/test-req-001-stream-errors.test.ts`: AC-1 at line 29, AC-2 at line 36, AC-3 at line 49 |
| REQ-002 | `src/sync-server/test/test-req-002-stream-frames.test.ts`: AC-1 at line 25, AC-2 at line 31, AC-3 at line 37 |
| REQ-003 | `src/sync-server/test/test-req-003-stream-cap.test.ts`: AC-1 at line 33, AC-2 at line 38, AC-3 at line 44 |
| REQ-004 | `src/sync-server/test/test-req-004-token-cap-race.test.ts`: AC-1 at line 42, AC-2 at line 70, AC-3 at line 77 |

## Security

- No critical or high finding stays open.
- Mitigated, high: one frame stopped the server (S-4101).
- Mitigated, medium: streams per token (S-4102), and the token cap race (S-4103).
- Mitigated, low: small frames kept a stream busy (S-4104).

## Execution evidence

- The pass 2 crash probe now gets close 1009, and `/healthz` answers 200. Before, the server exited 1.
- 80 parallel issues on PostgreSQL now give 50 × 201 and 30 × 409. Before, 52 got 201.
- One token now holds 5 streams, and one note change sends 5 messages. Before, it held 90.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 3 files under `docs/`, 3 in `src/sync-server/docs/`, and ADR-0029.
- One inline cycle against `writing-standards.md`. It cut `api-index.md` and `architecture-overview.md` under their word limits.
- Final `prose-check.mjs check` exit code: 0.
