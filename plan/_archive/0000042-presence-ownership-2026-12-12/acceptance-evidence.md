---
title: "Acceptance Evidence - 0000042-presence-ownership"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000042-presence-ownership

**Decision:** accepted by the agent. Unit runs and integration runs on real servers verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. REQ-001 to REQ-003 each have tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 213 unit and integration tests, PostgreSQL tests included, and 41 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/board-model/test/test-req-001-malformed-presence.test.ts` AC-1 at line 7. `src/sync-server/test/test-req-001-malformed-presence.test.ts` AC-2 and AC-3 at line 15 |
| REQ-002 | `src/sync-server/test/test-req-002-client-id-ownership.test.ts`: AC-1 at line 33, AC-2 at line 42, AC-3 at line 51 |
| REQ-003 | `src/sync-server/test/test-req-003-agents-out-of-voice.test.ts`: AC-1 at line 31, AC-2 at line 38, AC-3 at line 45 |

## Security

- No critical or high finding stays open.
- Mitigated, medium: client id takeover (S-4201).
- Mitigated, medium: agents in voice (S-4202).
- Mitigated, low: primitive states closed the sender (S-4203).
- Accepted, low: a freed id passes to the next sender (S-4204).

## Execution evidence

- In the hijack probe, a second connection on Alice's id now leaves her cursor at (1, 1). Its clear leaves her state in place, and no forged signal arrives.
- In the primitive probe, states of `5`, `"str"`, `[1,2]`, `true`, and `0` drop. The sender's connection stays open, and its next cursor arrives.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 3 files under `docs/`, 2 in `src/sync-server/docs/`, 2 in `src/board-model/docs/`, and ADR-0031.
- One inline cycle against `writing-standards.md`. It cut `api-index.md` and `architecture-overview.md` under their word limits.
- Final `prose-check.mjs check` exit code: 0.
