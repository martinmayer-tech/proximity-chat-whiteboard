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

| Metric | Measured on 2026-12-26 | Floor |
|--------|------------------------|-------|
| Lines | 76.71% | 76% |
| Branches | 70.44% | 70% |
| Functions | 71.99% | 71% |
| Statements | 74.85% | 74% |

Counts from the run on 2026-12-12.

| Suite | Command | Result |
|---|---|---|
| Unit | `cd src/canvas-web && pnpm exec vitest run` | 76 passed in 24 files |
| End-to-end | `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium timeout 300 pnpm exec playwright test` in `src/canvas-web` | 45 passed |
| Sign-in | `KEYCLOAK_ADMIN_PASSWORD=... pnpm exec playwright test -c playwright.auth.config.ts` in `src/canvas-web`, with Keycloak on port 8080 | 3 passed |

The unit tests cover the board name (REQ-002) and the camera (REQ-003). The end-to-end tests cover REQ-004 AC-1 to AC-3 and NFR-001 of 0000001. They also cover REQ-002 AC-1 and AC-2 of 0000002, the offline copy. The sign-in suite covers REQ-002 AC-1 and AC-2 of 0000003.

For 0000004, the unit tests cover the cursor throttle and the remote cursor list (REQ-003 AC-3). `e2e/test-req-003-live-cursors.spec.ts` holds 3 tests in two browser contexts. They cover REQ-003 AC-1 and AC-2, and check that a person never sees their own cursor. `e2e-auth/test-req-003-signed-in-cursors.spec.ts` checks that two signed-in people see each other's names. The global setup creates three users with random passwords. The sign-in test uses Ada Tester. The cursor test uses Grace Tester and Alan Tester, so no account signs in from two workers at once.

For 0000005, the unit tests cover the voice peer list, the offerer rule, and `parseIceServers`. `e2e/test-req-003-voice-mesh.spec.ts` holds 4 tests in two browser contexts. Three cover REQ-003 AC-1 to AC-3: audio both ways within 3 seconds, mute and leave, and a blocked microphone. The fourth checks that a closed page drops its peer connection on the other side.

For 0000006, `src/test-req-001-spatial-mapping.test.ts` holds 4 tests. They cover REQ-001 AC-1 to AC-3 and the speed of each function. `e2e/test-req-002-positional-voices.spec.ts` holds 4 tests. They cover REQ-002 AC-1 to AC-3. AC-1 checks a 6 dB ear difference by side. AC-2 checks a 9 dB drop with distance and checks that zoom leaves the level unchanged. AC-3 checks one panner per voice. The spec's NFR-001 test checks that a cursor move reaches its panner within 200 ms. `e2e/test-req-003-e2e-context-cleanup.spec.ts` holds 2 serial tests. They check that the next test finds no context the last one opened. The 0000005 mute test compares output levels from `levels()`, because the audio energy reads 0 with a muted element.

For 0000007, `src/test-req-002-range-rules.test.ts` holds 4 tests. They cover REQ-002 AC-1 to AC-3 and NFR-004, the speed of each range function. `e2e/test-req-003-range-mesh.spec.ts` holds 3 tests. They cover REQ-003 AC-1 to AC-3. AC-1 checks that a peer 2500 units away gets no link and no sound. AC-2 checks that the page hears a peer inside 2000 units within 3 seconds. AC-3 checks that a link stays open and silent up to 2400 units. It also checks that the link closes beyond 2400 and survives a pointer leave.

For 0000023, `src/test-req-001-pointer-input.test.ts` holds 3 tests for the hit test, the note drag, and the pan drag. `src/test-req-002-view-layout.test.ts` holds 3 tests for wheel steps, the grid, and the editor box. `src/test-req-003-note-diff.test.ts` holds 2 tests. One checks the diff sets, and one checks that one edit among 200 notes needs one redraw. The live notes end-to-end tests cover the redraw in a browser.

For 0000024, `src/test-req-001-link-cap-rule.test.ts` holds 4 tests. They cover REQ-001 AC-1 to AC-3 and NFR-002 for a crowd of 20 and a board of 51. `e2e/test-req-002-capped-mesh.spec.ts` holds 1 test for REQ-002 AC-1 and AC-2. Four pages 100 units apart set the cap to 2, and each holds 1 or 2 links at both ends.

For 0000026, `src/test-req-001-csp-policy.test.ts` holds 4 tests. They cover REQ-001 AC-1 to AC-3 and a sync URL that does not parse. `src/test-req-002-frame-rule.test.ts` checks the nginx frame rule. `src/test-req-003-bundle-hooks.test.ts` builds the page and checks that no script holds either hook name. `e2e/test-req-002-csp-board.spec.ts` holds 2 tests on the built page. Both fail on any policy violation. `e2e/test-req-003-no-test-hooks.spec.ts` holds 2 tests. One checks the built page has no hooks, and one checks the dev server page has both.

For 0000027, `src/test-req-002-note-selection.test.ts` holds 3 tests for `selectAt` and `selectionKey`. `e2e/test-req-003-delete-in-browser.spec.ts` holds 4 tests. They cover REQ-003 AC-1 to AC-3 and check that Backspace in the editor edits text. Its logged deletion sync p95 is 66 ms over 10 deletions.

For 0000028, `src/test-req-001-notice-rules.test.ts` holds 6 tests. They cover REQ-001 AC-1 to AC-3, the size cap close, and both paths of `startWithin`. `e2e/test-req-002-refused-banner.spec.ts` holds 2 tests for REQ-002 AC-1 and AC-2, with the refusal at `localhost`. `e2e/test-req-003-board-start-message.spec.ts` holds 3 tests for REQ-003 AC-1 to AC-3: no context, no WebGL, and a lost context.

For 0000029, `src/test-req-001-chunk-groups.test.ts` holds 3 tests. They check the size rule, the three named chunks, and the 500 kB limit on a real build. `src/test-req-002-renderers-on-demand.test.ts` holds 2 tests. They check that the built page preloads no renderer chunk. `e2e/test-req-003-split-page-board.spec.ts` holds 2 tests. One checks the page fetches each library chunk, and one syncs a note between two split pages.

The end-to-end run starts sync-server, Vite, and `vite preview` with a fresh build. Its logged sync p95 is 74 ms over 20 edits. The limit is 500 ms.

For 0000034, `e2e/test-req-003-editor-keeps-edits.spec.ts` holds 3 tests with two browsers. They cover REQ-003 AC-1 to AC-3: an editor closed without typing, edits in two places, and an emoji swap.

For 0000056, `src/timing.ts` runs a warm-up round, then keeps the best of five timed rounds (ADR-0040). The spatial mapping, range rules, and link cap rule tests use it. `src/test-req-001-best-of-rounds.test.ts` checks it with a fake clock.

For 0000064, `src/test-req-001-rebuild-gain.test.ts` checks the gain of a link that an offer opens. `src/test-req-002-pacer-drop.test.ts` checks that a closed link's queued signals never go out.

For 0000063, `src/test-req-001-delete-button-rule.test.ts` checks the 48 pixel rule. `e2e/test-req-002-zoomed-out-drag.spec.ts` drags a selected note at zoom 0.1.

For 0000059, `src/test-req-003-outage-sentence.test.ts` checks the `auth-unavailable` banner and that it keeps the sign-in.

For 0000046, `src/test-req-001-refusal-sign-out.test.ts` checks that only `unauthorised` signs the person out. `e2e/test-req-002-composing-keys.spec.ts` sends composing keys through the Chrome DevTools Protocol. `e2e/test-req-003-delete-after-edit.spec.ts` deletes a note after an edit.

For 0000045, `src/test-req-003-build-settings.test.ts` checks that a blank sync URL and a blank client id fall back to their defaults.

For 0000036, four unit files cover REQ-001 to REQ-004 with fake peer connections, awareness, and timers. `src/voice-fakes.ts` holds the fakes.

- `src/test-req-001-cancelled-join.test.ts`: a leave during the microphone wait, and a second join.
- `src/test-req-002-link-rebuild.test.ts`: a failed link, a fresh offer, and a rejected offer step.
- `src/test-req-003-signal-pacing.test.ts`: 96 signals stay at 50 or fewer a second, in order, and a leave clears the queue.
- `src/test-req-004-cache-return.test.ts`: the presence and voice after a cache return, and a normal show.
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

For 0000067, `src/test-req-001-relay-policy.test.ts` holds 2 tests for the ICE policy. `e2e-turn/test-req-002-relay-call.spec.ts` runs a relay-only call through coturn and checks each chosen path reads `relay`.

For 0000068, `src/test-req-001-cross-browser-projects.test.ts` checks the Firefox and WebKit projects and the CI job. The `cross-browser` CI job runs the voice mesh, live cursor, and sign-in specs in both engines.

`src/test-req-001-firefox-listener.test.ts` checks the listener fallback for Firefox, which lacks the `AudioListener` params.

For 0000069, `src/test-req-002-voice-cap-load.test.ts` checks the voice cap for 20 people across 54 layouts. Links stay mutual, within the cap, and reach everyone.

For 0000070, `src/test-req-002-turn-fetch.test.ts` holds 4 tests for the fetch and its fallback. `src/test-req-003-relay-secret.test.ts` holds 2 tests that keep the relay on the shared secret. The relay suite now runs on minted credentials.

For 0000073, `e2e/test-req-001-browser-voice-load.spec.ts` runs 8 real Chromium pages in one voice group. Under the default cap each page holds 7 live links for 20 seconds. With a cap of 4 each page holds 1 to 4 links at both ends. It runs in the `chromium-voice-load` project after the `chromium` project.

For 0000074, `src/test-req-001-relay-protocol.test.ts` holds 2 tests for the relay protocol stat. `src/test-req-002-tls-relay.test.ts` holds 3 tests for the TLS relay setup. CI runs the relay suite a second time over TLS.

For 0000075, `src/test-req-001-credential-renewal.test.ts` holds 4 tests for renewal with fake timers. `src/test-req-002-long-relay-setup.test.ts` checks the relay suite settings. `e2e-turn/test-req-002-long-relay-call.spec.ts` opens a link after the first credential expires.
