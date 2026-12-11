---
title: "Acceptance Evidence - 0000006-positional-audio"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000006-positional-audio

**Decision:** accepted by the agent. A browser run verified every criterion except REQ-001 AC-3, which unit tests cover. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new library |
| Requirement coverage | Pass. REQ-001 to REQ-003 each have tests named by requirement id. Every criterion maps to a test |
| Lint | Not configured. Backlog entry 0000014 still tracks it |
| Typecheck | Pass, 3 packages |
| Tests, clean clone | Pass. 91 unit and integration tests, with PostgreSQL. 19 end-to-end tests, and 3 sign-in tests against Keycloak. 113 in all, no skips |
| Baseline | The inherited failure, `src/canvas-web/e2e/test-req-004-live-notes.spec.ts`, no longer occurs. REQ-003 fixed its cause |
| Build | Pass. The bundle warning stays on backlog entry 0000012 |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/canvas-web/src/test-req-001-spatial-mapping.test.ts`: AC-1 at line 5, AC-2 at line 9, AC-3 at line 14, and a timing test at line 21 |
| REQ-002 | `src/canvas-web/e2e/test-req-002-positional-voices.spec.ts`: AC-1 at line 94, AC-2 at line 114, AC-3 at line 138, and NFR-001 at line 157 |
| REQ-003 | `src/canvas-web/e2e/test-req-003-e2e-context-cleanup.spec.ts`: AC-1 at lines 7 and 13. AC-2 rests on the full e2e run passing |

## Security

- No critical or high finding.
- Open, medium: a board with many voice peers makes each browser open many peer connections (S-501). Roadmap row 0000007 covers it.
- Accepted, low: `window.__voice` exposes ear levels and panner positions (S-602).
- Mitigated: `parseCursor` bounds every cursor before it reaches a panner (S-601).
- Test only: the positional voice spec turns off the browser's audio processing (S-603).
- `pnpm audit --prod` found no known vulnerabilities.

## Execution evidence

- Separate Chromium browsers used a voice-like file as the microphone, with the product's own audio settings.
- A voice 600 units to the right played 12.9 dB louder in the right ear from 2 to 8 kHz. The left side gave the mirror result.
- A voice at 1200 units played 12.2 dB quieter than at 300 units.
- A zoom to 1.33 left the listener and panner targets unchanged.
- With three people, each listener held two panners at the two cursors. Both ears carried sound.
- After the listener moved past a peer, the peer's voice moved to the other ear.
- A page without `AudioContext` still played all voices through plain audio elements.
- Not-verifiable: REQ-001 AC-3. A browser always has a view centre, and the run moved every pointer. The unit test covers all three cases.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 13 files under `docs/` and `src/canvas-web/docs/`.
- One cycle by a fresh-context reviewer. It made 8 edits in 4 files and corrected one claim about `levels()`.
- Final `prose-check.mjs check` exit code: 0.
