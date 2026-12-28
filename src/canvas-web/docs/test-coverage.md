---
title: "Test coverage - canvas-web"
summary: "Unit and end-to-end test counts, the commands that produce them, and the sync latency."
---
# Test coverage

## Mutation score

`pnpm run mutation` runs Stryker on `src/` (ADR-0082). It fails below the break threshold. The App CI `mutation` job runs it on each pull request.

| Measured on 2026-12-20 | Break threshold |
|------------------------|-----------------|
| 63.44% | 63% |

## Measured coverage

`pnpm run test` in this package measures V8 coverage of `src/` (ADR-0081). It fails below the floor. ADR-0087 raised the floors to the measured figures.

| Metric | Measured on 2026-12-28 | Floor |
|--------|------------------------|-------|
| Lines | 80.47% | 76% |
| Branches | 78.05% | 70% |
| Functions | 77.63% | 71% |
| Statements | 78.96% | 74% |

Counts from the run on 2026-12-12.

| Suite | Command | Result |
|---|---|---|
| Unit | `cd src/canvas-web && pnpm exec vitest run` | 76 passed in 24 files |
| End-to-end | `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium timeout 300 pnpm exec playwright test` in `src/canvas-web` | 45 passed |
| Sign-in | `KEYCLOAK_ADMIN_PASSWORD=... pnpm exec playwright test -c playwright.auth.config.ts` in `src/canvas-web`, with Keycloak on port 8080 | 3 passed |

The unit tests cover the board name (REQ-002) and the camera (REQ-003). The end-to-end tests cover REQ-004 AC-1 to AC-3 and NFR-001 of 0000001. They also cover REQ-002 AC-1 and AC-2 of 0000002, the offline copy. The sign-in suite covers REQ-002 AC-1 and AC-2 of 0000003.

For 0000004, the unit tests cover the cursor throttle and the remote cursor list (REQ-003 AC-3). `e2e/test-req-003-live-cursors.spec.ts` holds 3 tests in two browser contexts. They cover REQ-003 AC-1 and AC-2, and check that a person never sees their own cursor. `e2e-auth/test-req-003-signed-in-cursors.spec.ts` checks that two signed-in people see each other's names. The global setup creates three users with random passwords. The sign-in test uses Ada Tester. The cursor test uses Grace Tester and Alan Tester, so no account signs in from two workers at once.

For 0000023, `src/test-req-001-pointer-input.test.ts` holds 3 tests for the hit test, the note drag, and the pan drag. `src/test-req-002-view-layout.test.ts` holds 3 tests for wheel steps, the grid, and the editor box. `src/test-req-003-note-diff.test.ts` holds 2 tests. One checks the diff sets, and one checks that one edit among 200 notes needs one redraw. The live notes end-to-end tests cover the redraw in a browser.

For 0000026, `src/test-req-001-csp-policy.test.ts` holds 4 tests. They cover REQ-001 AC-1 to AC-3 and a sync URL that does not parse. `src/test-req-002-frame-rule.test.ts` checks the nginx frame rule. `src/test-req-003-bundle-hooks.test.ts` builds the page and checks that no script holds either hook name. `e2e/test-req-002-csp-board.spec.ts` holds 2 tests on the built page. Both fail on any policy violation. `e2e/test-req-003-no-test-hooks.spec.ts` holds 2 tests. One checks the built page has no hooks, and one checks the dev server page has both.

For 0000027, `src/test-req-002-note-selection.test.ts` holds 3 tests for `selectAt` and `selectionKey`. `e2e/test-req-003-delete-in-browser.spec.ts` holds 4 tests. They cover REQ-003 AC-1 to AC-3 and check that Backspace in the editor edits text. Its logged deletion sync p95 is 66 ms over 10 deletions.

For 0000028, `src/test-req-001-notice-rules.test.ts` holds 6 tests. They cover REQ-001 AC-1 to AC-3, the size cap close, and both paths of `startWithin`. `e2e/test-req-002-refused-banner.spec.ts` holds 2 tests for REQ-002 AC-1 and AC-2, with the refusal at `localhost`. `e2e/test-req-003-board-start-message.spec.ts` holds 3 tests for REQ-003 AC-1 to AC-3: no context, no WebGL, and a lost context.

For 0000029, `src/test-req-001-chunk-groups.test.ts` holds 3 tests. They check the size rule, the three named chunks, and the 500 kB limit on a real build. `src/test-req-002-renderers-on-demand.test.ts` holds 2 tests. They check that the built page preloads no renderer chunk. `e2e/test-req-003-split-page-board.spec.ts` holds 2 tests. One checks the page fetches each library chunk, and one syncs a note between two split pages.

The end-to-end run starts sync-server, Vite, and `vite preview` with a fresh build. Its logged sync p95 is 74 ms over 20 edits. The limit is 500 ms.

For 0000034, `e2e/test-req-003-editor-keeps-edits.spec.ts` holds 3 tests with two browsers. They cover REQ-003 AC-1 to AC-3: an editor closed without typing, edits in two places, and an emoji swap.

For 0000056, `src/timing.ts` runs a warm-up round, then keeps the best of five timed rounds (ADR-0040). The voice position and board distance tests use it. `src/test-req-001-best-of-rounds.test.ts` checks it with a fake clock.

For 0000063, `src/test-req-001-delete-button-rule.test.ts` checks the 48 pixel rule. `e2e/test-req-002-zoomed-out-drag.spec.ts` drags a selected note at zoom 0.1.

For 0000059, `src/test-req-003-outage-sentence.test.ts` checks the `auth-unavailable` banner and that it keeps the sign-in.

For 0000046, `src/test-req-001-refusal-sign-out.test.ts` checks that only `unauthorised` signs the person out. `e2e/test-req-002-composing-keys.spec.ts` sends composing keys through the Chrome DevTools Protocol. `e2e/test-req-003-delete-after-edit.spec.ts` deletes a note after an edit.

For 0000045, `src/test-req-003-build-settings.test.ts` checks that a blank sync URL and a blank client id fall back to their defaults.

For 0000036 and later, these unit files cover single rules.


- `src/test-req-001-first-within.test.ts`: a slow read before one within the limit, no read within it, and the voice tests keep their limits.
- `src/test-req-001-copy-name.test.ts` and `src/test-req-002-sign-out-clear.test.ts`: copy names per account, and the sign-out clear with and without a database list.
- `src/test-req-001-frame-self.test.ts`: `frame-src` with and without sign-in.
- `src/test-req-001-flush-before-destroy.test.ts` and `e2e/test-req-001-switch-keeps-text.spec.ts`: a flush runs before the document closes, and typed text survives a board switch.
For 0000039, `src/test-req-001-page-wheel-zoom.test.ts` holds 2 tests for page-mode and other wheel steps.
For 0000049, `e2e/test-req-001-text-inside-note.spec.ts` holds 2 pixel tests for long and short note text.
For 0000050, `src/test-req-001-pixel-ratio-watch.test.ts` and `src/test-req-002-text-zoom-resolution.test.ts` hold 2 tests each.
For 0000033, `src/test-req-002-token-client.test.ts` holds 2 tests for the token client and the policy. `e2e-auth/test-req-001-token-panel.spec.ts` covers the panel against Keycloak (0000066).

For 0000066, the sign-in suite runs against a real Keycloak with seven users. Each test file signs in with its own users through `e2e-auth/sign-in.ts`.

- `e2e-auth/test-req-001-token-panel.spec.ts` issues a token in the panel, reads the board with it, and revokes it.
- `e2e-auth/test-req-002-offline-copy.spec.ts` checks the offline copy name holds the subject, and that sign-out deletes it.
- `e2e-auth/test-req-003-signed-in-voice.spec.ts` checks that two people link voice and that one person's two tabs don't.

For 0000068, `src/test-req-001-cross-browser-projects.test.ts` checks the Firefox and WebKit projects and the CI job. The `cross-browser` CI job runs the core voice, live cursor, and sign-in specs in both engines.

## Voice on the service

For 0000121, these unit tests cover the page's side of voice (ADR-0103). The SDK's own tests cover the audio, the microphone, and the return after a drop.

| File in `src/` | Covers |
|---|---|
| `test-req-001-ticket-source.test.ts` | The ticket request, its time limit, and its refusals |
| `test-req-002-board-voice.test.ts` | Join, retry, stop, cancelled join, mute, one entry per person, and close |
| `test-req-002-voice-position.test.ts` | Cursor, last cursor, and centre of the view |
| `test-req-002-voice-bar.test.ts` | Buttons and sentences |
| `test-req-002-voice-page.test.ts` | The page joins after sign-in, and keeps the call over a history reset |
| `test-req-002-voice-build.test.ts` | The policy, the settings, and the image |
| `test-req-002-voice-on-demand.test.ts` | The page never loads LiveKit before a voice join |
| `test-req-001-voice-roster.test.ts` | Muted and off-board marks |
| `test-req-001-board-distances.test.ts` | The distances of the board in `deploy/proximity/apps.json` |
| `test-req-004-cache-return.test.ts` | The presence after a return from the cache |

`pnpm run e2e:voice` runs the browser tests in `e2e-voice/` against LiveKit. It needs `LIVEKIT_BIN`.
