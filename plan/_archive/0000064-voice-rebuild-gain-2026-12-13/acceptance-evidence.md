---
title: "Acceptance Evidence - 0000064-voice-rebuild-gain"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000064-voice-rebuild-gain

**Decision:** accepted by the agent. Unit runs and the pass 3 browser probe verified every criterion. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new dependency. `pnpm audit --prod` found no known vulnerabilities |
| Requirement coverage | Pass. Each requirement has tests named by requirement id |
| Lint | Pass, zero warnings |
| Typecheck | Pass, 4 packages |
| Tests, clean clone | Pass. 284 unit and integration tests, PostgreSQL tests included, and 46 end-to-end tests |
| Baseline | No baseline failures existed, and none appeared |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/canvas-web/src/test-req-001-rebuild-gain.test.ts`: AC-1 at line 36, AC-2 at line 48 |
| REQ-002 | `src/canvas-web/src/test-req-002-pacer-drop.test.ts`: AC-1 at line 16, AC-2 at line 28 |

## Security

- No critical or high finding stays open.
- Accepted, low: a signal sent before a close can still reach the peer (S-6401).

## Execution evidence

- In two Chromium pages, the answerer's gain for the offerer reads 1 five seconds after a rebuild. Pass 3 read 0 until a cursor moved.
