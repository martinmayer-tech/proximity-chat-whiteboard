---
title: "Acceptance Evidence - 0000005-voice-chat-mesh"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000005-voice-chat-mesh

**Decision:** accepted by the agent. The agent verified every criterion that a run can show. Two criteria are not-verifiable in a browser run, and tests measure them. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. No new library |
| Requirement coverage | Pass. REQ-001 to REQ-003 each have tests named by requirement id. Every criterion maps to a test |
| Lint | Not configured. Backlog entry 0000014 still tracks it |
| Typecheck | Pass, 3 packages |
| Tests, clean clone | Pass. 87 unit and integration tests, with PostgreSQL. 13 end-to-end tests, and 3 sign-in tests against Keycloak. 103 in all, no skips |
| Baseline | No baseline failures existed, and none appeared |
| Build | Pass. The bundle warning stays on backlog entry 0000012 |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/board-model/test/test-req-001-voice-presence.test.ts`, 4 tests: AC-1 at line 8, AC-2 at line 21, AC-3 at line 36, and `readPresence` |
| REQ-002 | `src/sync-server/test/test-req-002-signal-relay.test.ts`, 4 tests: AC-1 at line 107, AC-2 at line 127, AC-3 at line 146, and NFR-002 at line 174 |
| REQ-003 | `src/canvas-web/e2e/test-req-003-voice-mesh.spec.ts`: AC-1 at line 29, AC-2 at line 50, AC-3 at line 93, and a closed page at line 82. `src/canvas-web/src/test-req-003-voice-mesh.test.ts` covers peer lists, offer order, and ICE server parsing |

## Security

- No critical or high finding.
- Open, medium: a board with many voice peers makes each browser open many peer connections (S-501). Roadmap row 0000007 covers it.
- Open, low: the rate caps apply per connection, not per person (S-502). A TURN credential in `VITE_ICE_SERVERS` would ship in the bundle (S-507).
- Accepted: peers in voice learn each other's network addresses (S-506), as ADR-0009 records.
- Mitigated: stamped `from` and voice checks on each signal (S-503), signal shape and size checks (S-504), and microphone access only after a click (S-508).
- The awareness rate cap closes S-401 from 0000004.
- `pnpm audit --prod` found no known vulnerabilities.

## Execution evidence

- Three people in Chromium with fake microphones joined voice on one board. All six peer connections carried audio 799 ms after the third join.
- After one person muted, the others saw "(muted)" on that person's label. The audio energy from that person stayed flat until unmute.
- After that person left voice, both others dropped the connection within 69 ms.
- A page with the microphone refused showed "Microphone blocked" and stayed out of voice.
- A Node.js client sent a spoofed `from`, signals to a peer out of voice and to an unknown id, and bad JSON. Only the valid signal arrived, with the real sender id. The log named each drop reason.
- Bursts of 100 signals and 100 awareness updates reached the peer as 60 and 3. The log held `rate-limited` lines for both kinds.
- Not-verifiable: REQ-001 AC-3 and NFR-002. A browser never sends a 16384-byte signal, and a browser run can't time the relay alone. Unit and integration tests measure each.
- Verification found a refused connection that still hides the banner. It predates this feature, and backlog entry 0000019 records it.

## Search evidence

- No report named a missing program.

## Docs edit pass

- Changed docs: 27 files under `docs/` and the component `docs/` folders.
- One cycle by a fresh-context reviewer. It made 21 changes in 13 files and fixed 4 doc claims that differed from the code.
- Final `prose-check.mjs check` exit code: 0.
