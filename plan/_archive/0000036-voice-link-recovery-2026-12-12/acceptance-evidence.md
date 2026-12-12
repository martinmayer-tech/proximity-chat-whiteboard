---
title: "Acceptance Evidence - 0000036-voice-link-recovery"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000036-voice-link-recovery

**Decision:** accepted by the agent. Unit runs verified every criterion, and the real-browser voice suites still pass. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. REQ-001 to REQ-004 each have tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 224 unit and integration tests, PostgreSQL tests included, and 41 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/canvas-web/src/test-req-001-cancelled-join.test.ts`: AC-1 at line 17, AC-2 at line 29 |
| REQ-002 | `src/canvas-web/src/test-req-002-link-rebuild.test.ts`: AC-1 at line 30, AC-2 at line 42, AC-3 at line 56 |
| REQ-003 | `src/canvas-web/src/test-req-003-signal-pacing.test.ts`: AC-1 at line 19, AC-2 at line 30, AC-3 at line 39 |
| REQ-004 | `src/canvas-web/src/test-req-004-cache-return.test.ts`: AC-1 at line 26, AC-2 at line 38, AC-3 at line 52 |

## Security

- No critical or high finding stays open.
- Mitigated, medium: a cancelled join kept the microphone on (S-3601).
- Mitigated, low: 8 new links passed the relay cap (S-3602).
- Accepted, low: repeated fresh offers rebuild a link each time (S-3603).

## Execution evidence

- A paced burst of 72 signals passed the real `sync-server` cap with 0 drops. Unpaced, the same burst lost 12, as pass 2 found.
- A paced burst of 96 signals passed with 0 drops. Unpaced, it lost 36.
- The 12 voice end-to-end tests pass in real Chromium, the capped mesh of 8 links included.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 3 files under `docs/`, 2 in `src/canvas-web/docs/`, and ADR-0032.
- One inline cycle against `writing-standards.md`. It cut `api-index.md` and `architecture-overview.md` under their word limits.
- Final `prose-check.mjs check` exit code: 0.
