---
title: "Acceptance Evidence - 0000007-proximity-range"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000007-proximity-range

**Decision:** accepted by the agent. A browser run verified every criterion except REQ-001 AC-2, which unit tests cover. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new library |
| Requirement coverage | Pass. REQ-001 to REQ-003 each have tests named by requirement id. Every criterion maps to a test |
| Lint | Not configured. Backlog entry 0000014 still tracks it |
| Typecheck | Pass, 3 packages |
| Tests, clean clone | Pass. 98 unit and integration tests, with PostgreSQL. 22 end-to-end tests, and 3 sign-in tests against Keycloak. 123 in all, no skips |
| Baseline | No baseline failures existed, and none appeared |
| Build | Pass. The bundle warning stays on backlog entry 0000012 |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/board-model/test/test-req-001-voice-position.test.ts`: AC-1 at line 8, AC-2 at line 13, AC-3 at line 21 |
| REQ-002 | `src/canvas-web/src/test-req-002-range-rules.test.ts`: AC-1 at line 5, AC-2 at line 16, AC-3 at line 21, and a timing test at line 27 |
| REQ-003 | `src/canvas-web/e2e/test-req-003-range-mesh.spec.ts`: AC-1 at line 114, AC-2 at line 122 with NFR-001, AC-3 at line 134 with NFR-002 and NFR-003 |

## Security

- No critical or high finding.
- Open, medium: a crowd in one place still makes a full mesh (S-501). Backlog 0000021 proposes a link cap.
- Mitigated: `parseVoice` bounds every voice position (S-701). The answerer checks range before it opens a link (S-702).
- Accepted, low: `voice.position` shares the last cursor while the pointer is away (S-703). The test hooks expose distance and gain (S-602).
- `pnpm audit --prod` found no known vulnerabilities.

## Execution evidence

- Five separate Chromium browsers used a voice-like file as the microphone, with the product's own audio settings.
- Two groups 2800 units apart each held one link, inside the group only.
- A person who walked from the far group to the near one linked to its members and dropped the far partner.
- A peer at 1750 units linked with range gain 0.5. It moved to 2700 units, and the link closed 116 ms later.
- A pointer leave kept every link open.
- A page without `AudioContext` set each audio element's volume to the range gain.
- Not-verifiable: REQ-001 AC-2. A browser always writes a valid position. The unit test covers each malformed case.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 19 files under `docs/` and the component `docs/` folders.
- One cycle by a fresh-context reviewer. It made 8 edits in 7 files and corrected 2 claims that differed from the code.
- Final `prose-check.mjs check` exit code: 0.
