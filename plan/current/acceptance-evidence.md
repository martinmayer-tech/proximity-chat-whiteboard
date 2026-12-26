---
title: "Acceptance Evidence - 0000094-voice-listener-visibility"
summary: "Checks, security findings, and execution evidence for the voice roster and printable names."
---
# Acceptance evidence - 0000094-voice-listener-visibility

**Decision:** accepted by the agent. The voice bar lists everyone in voice, marks people off the board, and names show only visible text.

## Checks

| Check | Result |
|-------|--------|
| Library audit | No new dependency |
| Lint | pass |
| Typecheck | pass |
| Unit tests | 153 `board-model`, 227 `canvas-web`, and 228 `sync-server` tests passed on the merged code |
| E2E | The new Chromium test passed locally on the merged code. CI runs the full suite |
| Archetype gates | none installed |
| Self-correction | 4 |

## Coverage

| Requirement | Criterion | Test |
|-------------|-----------|------|
| REQ-001 | AC-1, AC-2, AC-3 | `src/canvas-web/src/test-req-001-voice-roster.test.ts`, `src/canvas-web/e2e/test-req-001-voice-roster.spec.ts` |
| REQ-002 | AC-1, AC-2 | `src/board-model/src/test-req-002-printable-names.test.ts` |

## Security

No critical or high finding. The security report accepts two low findings.

## Execution evidence

- Before the merge, `board-model` passed 130 tests and `canvas-web` 194 tests with coverage on.

## Docs edit pass

6 changed docs, 2 cycles for word limits, prose-check exit 0.
