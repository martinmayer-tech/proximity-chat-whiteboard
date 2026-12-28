---
title: "North Star Report"
summary: "What the agent built towards the north star, and what remains open."
---
# North Star Report

**Achieved:** 2026-12-28T12:18:20Z (tenth goal. Earlier: 2026-12-28T03:55:29Z for the eighth and ninth goals, 2026-12-21T00:16:47Z, 2026-12-20T15:02:47Z, 2026-12-19T06:47:01Z, 2026-12-18T03:35:54Z, 2026-12-16T22:58:36Z, 2026-12-15T22:55:51Z, first goal 2026-12-11T05:15:51Z, next goal 2026-12-12T03:49:21Z)
**North star:** `plan/north-star.md`

## Summary

People share an infinite whiteboard, sign in through OpenID Connect, and see each other's named cursors. In voice, each person hears every voice from its cursor's direction, at a level that falls with distance. Voices beyond 2000 world units fall silent and their links close, so distant groups don't disturb each other.

The next goal is met as well. `sync-server` caps each board at 4 MiB, and each browser links at most 8 voices. The page sends a CSP, carries no test hooks in production, deletes notes, and explains refusals. CI lints the workspace, and the bundle loads in chunks. Agents work on boards through scoped tokens, the `/api/v1` API, and the `agent-mcp` tools.

Three bug hunt passes followed the next goal. They added 19 fix rows to the roadmap, and all 19 shipped. The fixes harden note text, tokens, outages, stores, body limits, zoomed-out controls, and voice link rebuilds.

A backlog clearance followed (ADR-0047). It ran all 14 open backlog entries as roadmap rows 38 to 51, and all 14 shipped. They add an agent token panel, an offline copy per account, and sharper, clipped note text. They also fix several edge cases in voice, cursors, tokens, and HTTP answers.

The human then asked for real Keycloak tests (ADR-0062). Row 52 added tests for the token panel, offline copy, and signed-in voice. The token test found that the panel pre-filled the document name, and the row fixed it.

The third goal covered networks, browsers, and load (ADR-0064). It added rows 53 to 55, and all 3 shipped:

- Row 53 adds a relay-only voice mode and a coturn Compose profile. CI runs a call through coturn (ADR-0065).
- Row 54 runs the voice and sign-in tests in Firefox and WebKit (ADR-0066). It fixed Firefox voice, which never joined because Firefox lacks the `AudioListener` params.
- Row 55 runs 20 people on one board, and their notes converge within 5 seconds (ADR-0067). It fixed the voice cap, which left 11 of 20 people at one spot with no link.

The report PR also fixed a Firefox test flake. Firefox's `getStats` could hang on a closing link, so the stats hook now gives up after a second.

The fourth goal covered relay security and longer, heavier load (ADR-0068). It added rows 56 to 58, and all 3 shipped:

- Row 56 has `sync-server` mint short-lived coturn credentials, and the page fetches them on voice join (ADR-0069). The page build no longer holds a TURN password.
- Row 57 soaks one board with 60 clients for 3 minutes against PostgreSQL (ADR-0070). The server heap grew 3.1 MiB, and all 18 stores landed. A first draft found that in-process client documents hid the server heap, so the clients moved to a child process.
- Row 58 runs 8 real Chromium pages in one voice group (ADR-0071). 28 links held for 20 seconds, and a cap of 4 held. The spec runs in its own Playwright project, since 16 pages at once failed to draw.

The fifth goal covered relay encryption, credential renewal, and a longer soak (ADR-0072). It added rows 59 to 61, and all 3 shipped:

- Row 59 lets coturn serve TURN over TLS on port 5349 when it has a certificate (ADR-0073). Voice stats name the relay protocol, and CI runs the relay suite over TLS. Chromium drops a self-signed TURN certificate, so the TLS test run skips the certificate check.
- Row 60 renews TURN credentials at 80 per cent of their lifetime and applies them to live links (ADR-0074). The relay keeps live allocations past expiry, so the test opens a new link after expiry. That test fails with renewal off.
- Row 61 adds a `long-soak` CI job with 100 clients for 10 minutes (ADR-0075). Locally, 29,938 edits landed in 60 stores with no failure. Heap grew 14 MiB, within the 32 MiB bound.

The sixth goal covered board history and the relay certificate (ADR-0076). It added rows 62 and 63, and both shipped:

- Row 62 resets a board's Yjs history when tombstones outgrow the live notes. The human approved the reset at a north-star stop (ADR-0077). Each reset archives the old state in `board_history_archive`. The server refuses old history, and clients reapply unsent notes (ADR-0078). The soak ran 5,397 edits with 1 reset and heap between 21.9 and 24.0 MiB.
- Row 63 signs the TLS relay certificate with a one-day test CA that Chromium trusts (ADR-0079). The TLS run drops the ignore flag. A local run failed with the CA removed.

The seventh goal covered code quality, unit test coverage, and security across every component (ADR-0080). It added rows 64 to 70, and all 7 shipped:

- Row 64 measures V8 coverage in each package with a floor in CI, and adds type-aware ESLint rules (ADR-0081).
- Row 65 runs Stryker mutation tests with a score floor per package (ADR-0082). New tests raised `board-model` from 78.15% to 92.87%.
- Row 66 closes sockets at token expiry, times out PostgreSQL calls, and bounds in-memory maps (ADR-0083).
- Row 67 caps peer positions, names, and text, and caps agent response bodies at 8 MiB (ADR-0084).
- Row 68 drops stale voice answers, caps queued candidates, and limits link rebuilds per peer (ADR-0085).
- Row 69 pins images by digest, runs them unprivileged and read-only, and adds Dependabot (ADR-0086).
- Row 70 adds unit tests for sign-in, sync, and both process entry points, and raises the floors (ADR-0087).

The eighth goal covered the security scan of 2026-12-25 and the backlog (ADR-0088). Rows 71 to 80 shipped, and row 81 closed with no change:

- Row 71 keeps the relay off loopback, private, and other special addresses (ADR-0089).
- Row 72 caps sync requests and board connections (ADR-0090).
- Row 73 lists everyone in voice, and cleans person names (ADR-0091).
- Row 74 gives each board an owner and members. Only they open it (ADR-0093).
- Row 75 checks email at registration, sets a password policy, and slows repeated failed sign-ins (ADR-0094).
- Row 76 keeps at most 9 old states per board (ADR-0095).
- Row 77 limits all agents of one person together. In a flood test, another person's median wait fell from 829 ms to 3 ms (ADR-0096).
- Row 78 checks libraries and scans for secrets in CI. A ruleset for `main` waits for the human (ADR-0097).
- Row 79 proves that idle boards leave memory. A probe of 10,387 random visits left none loaded (ADR-0098).
- Row 80 carries a revoke or a removal to every server on the database (ADR-0099).

The ninth goal scanned every component again. Row 82 fixed the serious findings, such as calls that dropped at each token renewal (ADR-0092). The other findings became 10 backlog entries.

The tenth goal turned proximity chat into a service for other apps (ADR-0100). Rows 85 to 89 moved into row 84, and row 93 joined late. Rows 83, 84, and 90 to 93 shipped:

- Row 83 puts the distance rules and audio placement into `proximity-model` (ADR-0101).
- Row 84 adds `proximity-server`, LiveKit, and the SDK `proximity-client`. Any app with Keycloak gets positions, voice, and text (ADR-0102).
- Row 90 moves the whiteboard's voice to the service. The old relay and the direct links between browsers are gone (ADR-0103).
- Row 91 runs the service beside another app on one server. CI rehearses it beside a stub of Event Storming (ADR-0104).
- Row 92 puts 20 people in one space for 60 seconds. LiveKit used 0.27 cores and lost no packet (ADR-0105).
- Row 93 packs the SDK into one file that another repository can install (ADR-0106).

The report PR also fixed two CI faults. A program of the runner held port 443 on one address, which stopped the shared server rehearsal. The load check had no wider limit for the return of a dropped person on a full machine.

## Shipped features

| Order | Feature id | Title | PR | Version |
|-------|-----------|-------|----|---------|
| 1 | 0000001-shared-canvas-skeleton | Shared infinite canvas | [#1](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/1) | 0.1.0 |
| 2 | 0000002-board-persistence | Board persistence | [#2](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/2) | 0.2.0 |
| 3 | 0000003-oidc-sign-in | Sign-in | [#3](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/3) | 0.3.0 |
| 4 | 0000004-live-named-cursors | Live named cursors | [#4](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/4) | 0.4.0 |
| 5 | 0000005-voice-chat-mesh | Voice chat | [#5](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/5) | 0.5.0 |
| 6 | 0000006-positional-audio | Positional audio | [#6](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/6) | 0.6.0 |
| 7 | 0000007-proximity-range | Proximity range | [#7](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/7) | 0.7.0 |
| 8 | 0000022-workspace-eslint | ESLint in CI | [#9](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/9) | 0.8.0 |
| 9 | 0000023-board-view-unit-tests | Board view unit tests | [#10](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/10) | 0.9.0 |
| 10 | 0000024-voice-peer-cap | Voice peer cap | [#11](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/11) | 0.10.0 |
| 11 | 0000025-board-size-cap | Board size cap | [#12](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/12) | 0.11.0 |
| 12 | 0000026-production-build-hardening | Production build hardening | [#13](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/13) | 0.12.0 |
| 13 | 0000027-note-deletion | Note deletion | [#14](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/14) | 0.13.0 |
| 14 | 0000028-failure-messages | Failure messages | [#15](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/15) | 0.14.0 |
| 15 | 0000029-bundle-split | Bundle split | [#16](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/16) | 0.15.0 |
| 16 | 0000030-agent-tokens | Agent tokens | [#17](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/17) | 0.16.0 |
| 17 | 0000031-agent-api | Agent API | [#18](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/18) | 0.17.0 |
| 18 | 0000032-agent-mcp | Agent MCP server | [#19](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/19) | 0.18.0 |
| 19 | 0000034-note-text-integrity | Note text integrity | [#21](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/21) | 0.19.0 |
| 20 | 0000035-api-edge-fixes | API edge fixes | [#22](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/22) | 0.20.0 |
| 21 | 0000041-event-stream-guards | Event stream guards | [#23](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/23) | 0.21.0 |
| 22 | 0000055-size-cap-estimate | Size cap estimate | [#24](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/24) | 0.22.0 |
| 23 | 0000042-presence-ownership | Presence ownership | [#25](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/25) | 0.23.0 |
| 24 | 0000036-voice-link-recovery | Voice link recovery | [#26](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/26) | 0.24.0 |
| 25 | 0000043-note-text-schema | Note text schema | [#27](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/27) | 0.25.0 |
| 26 | 0000044-mcp-client-hardening | MCP client hardening | [#28](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/28) | 0.26.0 |
| 27 | 0000045-startup-settings | Startup settings | [#29](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/29) | 0.27.0 |
| 28 | 0000046-editor-input-fixes | Editor input fixes | [#30](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/30) | 0.28.0 |
| 29 | 0000057-durable-stores | Durable stores | [#31](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/31) | 0.29.0 |
| 30 | 0000058-size-check-cost | Size check cost | [#32](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/32) | 0.30.0 |
| 31 | 0000056-timing-checks | Timing checks | [#33](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/33) | 0.31.0 |
| 32 | 0000059-outage-answers | Outage answers | [#34](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/34) | 0.32.0 |
| 33 | 0000060-token-checks | Token checks | [#35](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/35) | 0.33.0 |
| 34 | 0000061-note-edit-limits | Note edit limits | [#36](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/36) | 0.34.0 |
| 35 | 0000062-http-body-limits | HTTP body limits | [#37](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/37) | 0.35.0 |
| 36 | 0000063-zoomed-out-controls | Zoomed-out controls | [#38](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/38) | 0.36.0 |
| 37 | 0000064-voice-rebuild-gain | Voice rebuild gain | [#39](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/39) | 0.37.0 |
| 38 | 0000065-voice-test-limits | Voice test limits | [#41](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/41) | 0.38.0 |
| 39 | 0000037-offline-copy-per-account | Offline copy per account | [#42](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/42) | 0.39.0 |
| 40 | 0000052-frame-src-self | Frame source self | [#43](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/43) | 0.40.0 |
| 41 | 0000053-presence-colour-check | Presence colour check | [#44](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/44) | 0.41.0 |
| 42 | 0000047-token-name-format-chars | Token name format characters | [#45](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/45) | 0.42.0 |
| 43 | 0000040-stream-revoke-race | Stream revoke race | [#46](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/46) | 0.43.0 |
| 44 | 0000048-http-edge-answers | HTTP edge answers | [#47](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/47) | 0.44.0 |
| 45 | 0000038-editor-text-on-board-switch | Editor text on board switch | [#48](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/48) | 0.45.0 |
| 46 | 0000054-voice-same-user-tabs | Voice same user tabs | [#49](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/49) | 0.46.0 |
| 47 | 0000051-cursor-over-overlays | Cursor over overlays | [#50](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/50) | 0.47.0 |
| 48 | 0000039-page-mode-wheel-zoom | Page-mode wheel zoom | [#51](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/51) | 0.48.0 |
| 49 | 0000049-note-text-overflow | Note text overflow | [#52](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/52) | 0.49.0 |
| 50 | 0000050-pixel-ratio-and-text-zoom | Pixel ratio and text zoom | [#53](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/53) | 0.50.0 |
| 51 | 0000033-agent-token-page | Agent token page | [#54](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/54) | 0.51.0 |
| 52 | 0000066-keycloak-feature-tests | Keycloak feature tests | [#56](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/56) | 0.52.0 |
| 53 | 0000067-turn-relay | TURN relay | [#58](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/58) | 0.53.0 |
| 54 | 0000068-cross-browser-suites | Cross-browser suites | [#59](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/59) | 0.54.0 |
| 55 | 0000069-board-load-check | Board load check | [#60](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/60) | 0.55.0 |
| 56 | 0000070-short-lived-turn-credentials | Short-lived TURN credentials | [#62](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/62) | 0.56.0 |
| 57 | 0000072-board-soak-test | Board soak test | [#63](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/63) | 0.57.0 |
| 58 | 0000073-browser-voice-load | Browser voice load | [#64](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/64) | 0.58.0 |
| 59 | 0000074-relay-tls | Relay TLS | [#66](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/66) | 0.59.0 |
| 60 | 0000075-credential-renewal | Credential renewal | [#67](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/67) | 0.60.0 |
| 61 | 0000076-long-soak | Long soak | [#68](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/68) | 0.61.0 |
| 62 | 0000077-board-history-compaction | Board history compaction | [#70](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/70) | 0.62.0 |
| 63 | 0000078-trusted-relay-certificate | Trusted relay certificate | [#71](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/71) | 0.63.0 |
| 64 | 0000082-coverage-gate | Coverage gate | [#73](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/73) | 0.64.0 |
| 65 | 0000090-mutation-testing | Mutation testing | [#74](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/74) | 0.65.0 |
| 66 | 0000083-server-hardening | Server hardening | [#75](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/75) | 0.66.0 |
| 67 | 0000084-peer-input-bounds | Peer input bounds | [#76](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/76) | 0.67.0 |
| 68 | 0000085-voice-signalling-hardening | Voice signalling hardening | [#77](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/77) | 0.68.0 |
| 69 | 0000086-web-and-container-hardening | Web and container hardening | [#78](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/78) | 0.69.0 |
| 70 | 0000087-unit-test-gaps | Unit test gaps | [#88](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/88) | 0.70.0 |
| 71 | 0000092-relay-peer-limits | Relay peer limits | [#91](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/91) | 0.71.0 |
| 72 | 0000093-sync-request-caps | Sync request caps | [#92](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/92) | 0.72.0 |
| 73 | 0000094-voice-listener-visibility | Voice listener visibility | [#100](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/100) | 0.75.0 |
| 74 | 0000095-board-membership | Board membership | [#101](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/101) | 0.76.0 |
| 75 | 0000096-registration-policy | Registration policy | [#102](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/102) | 0.77.0 |
| 76 | 0000081-archive-retention | Archive retention | [#103](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/103) | 0.78.0 |
| 77 | 0000089-owner-edit-rate-cap | Owner edit rate cap | [#104](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/104) | 0.79.0 |
| 78 | 0000097-repo-safeguards | Repository safeguards | [#105](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/105) | 0.80.0 |
| 79 | 0000079-idle-board-unload | Idle board unload | [#106](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/106) | 0.81.0 |
| 80 | 0000088-multi-replica-revoke | Multi-replica revoke | [#107](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/107) | 0.82.0 |
| 82 | 0000098-audit-fixes | Audit fixes | [#94](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/94) | 0.74.0 |
| 83 | 0000114-proximity-model | Proximity model | [#109](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/109) | 0.83.0 |
| 84 | 0000115-proximity-server | Proximity service and SDK | [#110](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/110) | 0.84.0 |
| 90 | 0000121-whiteboard-on-service | Whiteboard on the service | [#111](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/111) | 0.85.0 |
| 91 | 0000122-shared-server-deployment | Shared server deployment | [#112](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/112) | 0.86.0 |
| 92 | 0000123-service-load-check | Service load check | [#114](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/114) | 0.87.0 |
| 93 | 0000126-sdk-package | SDK package | [#115](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/115) | 0.88.0 |

## Decisions

| ADR | Title | Decided by |
|-----|-------|-----------|
| ADR-0001 | Roadmap feature split | agent |
| ADR-0002 | Workspace layout and board data ownership | agent |
| ADR-0003 | Large release budget for the walking skeleton | agent |
| ADR-0004 | Host toolchain checks where no Docker daemon runs | agent |
| ADR-0005 | Board storage in PostgreSQL owned by sync-server | agent |
| ADR-0006 | Offline copy of each board in IndexedDB | agent |
| ADR-0007 | OIDC sign-in with Keycloak and token checks in sync-server | agent |
| ADR-0008 | Cursor presence on Yjs awareness, stamped by sync-server | agent |
| ADR-0009 | Voice over a WebRTC mesh with signals relayed by sync-server | agent |
| ADR-0010 | Positional audio with one HRTF panner per voice | agent |
| ADR-0011 | Hearing radius with shared voice positions | agent |
| ADR-0012 | Next goal feature split | agent |
| ADR-0013 | ESLint flat config without type information | agent |
| ADR-0014 | Pure board input functions and a note diff redraw | agent |
| ADR-0015 | Voice link cap by mutual nearest peers | agent |
| ADR-0016 | Board size cap in beforeSync | agent |
| ADR-0017 | Content-Security-Policy from the build | agent |
| ADR-0018 | Test hooks in dev builds only | agent |
| ADR-0019 | Note deletion with one local selection | agent |
| ADR-0020 | Refusal banner and board start messages | agent |
| ADR-0021 | Library chunk groups | agent |
| ADR-0022 | Scoped agent tokens | agent |
| ADR-0023 | Agent note routes and event stream | agent |
| ADR-0024 | agent-mcp stdio server | agent |
| ADR-0025 | Bug hunt fix rows | agent |
| ADR-0026 | Merged note text edits | agent |
| ADR-0027 | Memory board store | agent |
| ADR-0028 | Second hunt pass rows | agent |
| ADR-0029 | Event stream limits | agent |
| ADR-0030 | Weighted size estimate | agent |
| ADR-0031 | Awareness client ownership | agent |
| ADR-0032 | Voice link recovery | agent |
| ADR-0033 | Note text repair | agent |
| ADR-0034 | MCP client answers | agent |
| ADR-0035 | Blank settings | agent |
| ADR-0036 | Editor input rules | agent |
| ADR-0037 | Third hunt pass rows | agent |
| ADR-0038 | Store retry | agent |
| ADR-0039 | Measure at the cap | agent |
| ADR-0040 | Timing checks | agent |
| ADR-0041 | Outage answers | agent |
| ADR-0042 | Token checks | agent |
| ADR-0043 | Note edit limits | agent |
| ADR-0044 | HTTP body limits | agent |
| ADR-0045 | Zoomed-out controls | agent |
| ADR-0046 | Voice rebuild gain | agent |
| ADR-0047 | Backlog clearance rows | agent |
| ADR-0048 | Voice test limits | agent |
| ADR-0049 | Offline copy per account | agent |
| ADR-0050 | Frame source self | agent |
| ADR-0051 | Presence colour check | agent |
| ADR-0052 | Token name format characters | agent |
| ADR-0053 | Stream revoke race | agent |
| ADR-0054 | HTTP edge answers | agent |
| ADR-0055 | Editor text on board switch | agent |
| ADR-0056 | Voice same user tabs | agent |
| ADR-0057 | Cursor over overlays | agent |
| ADR-0058 | Page-mode wheel zoom | agent |
| ADR-0059 | Note text overflow | agent |
| ADR-0060 | Pixel ratio and text zoom | agent |
| ADR-0061 | Agent token page | agent |
| ADR-0062 | Keycloak feature tests row | agent |
| ADR-0063 | Keycloak feature tests | agent |
| ADR-0064 | Third goal rows | agent |
| ADR-0065 | TURN relay | agent |
| ADR-0066 | Cross-browser suites | agent |
| ADR-0067 | Board load check | agent |
| ADR-0068 | Fourth goal rows | agent |
| ADR-0069 | Short-lived TURN credentials | agent |
| ADR-0070 | Board soak test | agent |
| ADR-0071 | Browser voice load | agent |
| ADR-0072 | Fifth goal rows | agent |
| ADR-0073 | Relay TLS | agent |
| ADR-0074 | Credential renewal | agent |
| ADR-0075 | Long soak | agent |
| ADR-0076 | Sixth goal rows | agent |
| ADR-0077 | Board history reset | human |
| ADR-0078 | History reset mechanics | agent |
| ADR-0079 | Trusted relay certificate | agent |
| ADR-0080 | Seventh goal rows | agent |
| ADR-0081 | Coverage gate | agent |
| ADR-0082 | Mutation testing | agent |
| ADR-0083 | Server bounds | agent |
| ADR-0084 | Peer bounds | agent |
| ADR-0085 | Voice signal bounds | agent |
| ADR-0086 | Locked images | agent |
| ADR-0087 | Unit test gaps | agent |
| ADR-0088 | Eighth goal rows | agent |
| ADR-0089 | Relay peer limits | agent |
| ADR-0090 | Sync request caps | agent |
| ADR-0091 | Voice listener visibility | agent |
| ADR-0092 | Audit fixes | agent |
| ADR-0093 | Board membership | agent |
| ADR-0094 | Registration policy | agent |
| ADR-0095 | Archive retention | agent |
| ADR-0096 | Owner edit rate cap | agent |
| ADR-0097 | Repository safeguards | agent |
| ADR-0098 | Idle board unload | agent |
| ADR-0099 | Multi-replica revoke | agent |
| ADR-0100 | Proximity chat service | agent, on a goal and a media server that the human chose |
| ADR-0101 | Proximity model | agent |
| ADR-0102 | Proximity service and SDK | agent |
| ADR-0103 | Whiteboard on the service | agent |
| ADR-0104 | Shared server deployment | agent |
| ADR-0105 | Service load check | agent |
| ADR-0106 | SDK package | agent |

## Stops

| Feature id | Stop | Resolution |
|-----------|------|-----------|
| 0000001-shared-canvas-skeleton | PR create failed with HTTP 422, because origin had no `main` branch | The human allowed the agent to push a new `main` from commit 9622079 |
| 0000077-board-history-compaction | North-star conflict: a history reset rewrites stored board data (ADR-0076) | The human chose the guarded reset and asked to keep the other options in the backlog (ADR-0077) |

## Open items

| Entry | Priority | Item |
|-------|----------|------|
| 0000099 | medium | Agent edit cost |
| 0000100 | medium | Sync message cap |
| 0000102 | medium | Page test gaps |
| 0000105 | medium | Compose production profile |
| 0000107 | medium | Shared computer copy |
| 0000109 | medium | Ownership transfer |
| 0000111 | medium | Event stream limits |
| 0000112 | medium | Mutation run time |
| 0000125 | medium | A relay of its own |
| 0000101 | low | Cursor redraw cost |
| 0000103 | low | Shared limit imports |
| 0000104 | low | Web header hardening |
| 0000106 | low | Token table growth |
| 0000110 | low | Board list |
| 0000113 | low | Scan value cleanup |
| 0000124 | low | Chromium audio address |

Four items need the human:

- The first install on the real server. `deploy/shared-server/README.md` holds the steps, and only the owner can do the DNS and firewall steps.
- The Event Storming changes. They belong to the roadmap of that repository.
- The settings of the GitHub repository. `main` has no protection, and GitHub's secret scanning is off. The steps are in `.github/rulesets/README.md`.
- 14 open Dependabot pull requests, #79 to #87 and #95 to #99. The check `squash-before-main` refuses their branches.

Row 81 (0000080, accept Yjs history growth) closed with no change, because the history reset of row 62 holds the heap flat.
