---
title: "Roadmap"
north-star: "plan/north-star.md"
---
# Roadmap

> The agent writes this file from `plan/north-star.md` and keeps it current. The human may read it, reorder rows, or drop rows at any time. The agent reads it again before each feature pick.

## Features

Status takes `planned`, `active`, `shipped`, or `dropped`. The agent picks the first `planned` row in order.

| Order | Feature id | Title | Outcome towards the north star | Status | PR |
|-------|-----------|-------|-------------------------------|--------|----|
| 1 | 0000001-shared-canvas-skeleton | Shared infinite canvas | Two browsers pan, zoom, and add notes on one live board through `sync-server`. Docker Compose and CI run it. | shipped | [#1](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/1) |
| 2 | 0000002-board-persistence | Board persistence | A board survives a server restart in PostgreSQL and loads offline from y-indexeddb. | shipped | [#2](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/2) |
| 3 | 0000003-oidc-sign-in | Sign-in | People sign in through OpenID Connect, and `sync-server` knows who each connection belongs to. | shipped | [#3](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/3) |
| 4 | 0000004-live-named-cursors | Live named cursors | Each person sees the others' cursors with a name and colour, so people in one area can identify each other. | shipped | [#4](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/4) |
| 5 | 0000005-voice-chat-mesh | Voice chat | People on one board can talk to each other over WebRTC, with signalling on the Hocuspocus connection. | shipped | [#5](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/5) |
| 6 | 0000006-positional-audio | Positional audio | Each voice comes from the direction of its cursor, with volume that falls with distance. Several voices stay distinct. | shipped | [#6](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/6) |
| 7 | 0000007-proximity-range | Proximity range | Voices beyond a hearing radius go silent and their connections close, so distant groups don't disturb each other. | shipped | [#7](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/7) |
| 8 | 0000022-workspace-eslint | ESLint in CI | The workspace runs ESLint in CI, so every later feature lands linted. | shipped | [#9](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/9) |
| 9 | 0000023-board-view-unit-tests | Board view unit tests | The board view has Vitest unit tests, so the polish features change it behind a test net. | shipped | [#10](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/10) |
| 10 | 0000024-voice-peer-cap | Voice peer cap | A crowd in one place links each browser to a capped set of the nearest voices, so no browser overloads. | shipped | [#11](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/11) |
| 11 | 0000025-board-size-cap | Board size cap | `sync-server` refuses to store a board above a size cap, so one board can't fill the database. | shipped | [#12](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/12) |
| 12 | 0000026-production-build-hardening | Production build hardening | `canvas-web` sends a Content-Security-Policy, and production builds hold no test hooks. | shipped | [#13](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/13) |
| 13 | 0000027-note-deletion | Note deletion | People can delete notes, and the deletion syncs to everyone on the board. | shipped | [#14](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/14) |
| 14 | 0000028-failure-messages | Failure messages | A refused connection shows a banner, and a board that can't start WebGL says why. | shipped | [#15](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/15) |
| 15 | 0000029-bundle-split | Bundle split | The `canvas-web` bundle splits into smaller chunks that load on demand. | shipped | [#16](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/16) |
| 16 | 0000030-agent-tokens | Agent tokens | People issue scoped agent tokens and revoke them, and `sync-server` checks them with jose. | shipped | [#17](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/17) |
| 17 | 0000031-agent-api | Agent API | Agents read and edit boards through REST and WebSocket endpoints under `/api/v1`, within their token scope. | shipped | [#18](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/18) |
| 18 | 0000032-agent-mcp | Agent MCP server | `agent-mcp` exposes board tools over MCP, so an agent client works on boards through the API. | shipped | [#19](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/19) |
| 19 | 0000034-note-text-integrity | Note text integrity | Note text survives emoji edits and other people's edits, because text writes keep surrogate pairs whole and the editor writes only real changes. | shipped | [#21](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/21) |
| 20 | 0000035-api-edge-fixes | API edge fixes | The agent API answers unknown paths with a JSON 404, reads the media type and bearer scheme in any case, and keeps memory boards. `agent-mcp` refuses unusable URLs. | shipped | [#22](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/22) |
| 21 | 0000041-event-stream-guards | Event stream guards | An oversized frame closes only its own event stream, each token holds a capped number of streams, and the 50-token cap holds under parallel issues. | shipped | [#23](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/23) |
| 22 | 0000055-size-cap-estimate | Size cap estimate | Delete-heavy updates count towards the size cap, so no board grows past 4 MiB, and a full board's first sync fits the frame limit. | shipped | [#24](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/24) |
| 23 | 0000042-presence-ownership | Presence ownership | Each awareness client id belongs to one connection, so no one can wear, clear, or sign as another person's presence. Agents can't join voice, and malformed states drop quietly. | shipped | [#25](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/25) |
| 24 | 0000036-voice-link-recovery | Voice link recovery | A cancelled voice join releases the mic, a failed link rebuilds, no offer failure goes unhandled, eight links fit the signal cap, and a page back from the cache rejoins. | shipped | [#26](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/26) |
| 25 | 0000043-note-text-schema | Note text schema | Edits stay exact beside embeds, markup types read as malformed, and lone surrogates read the same on every replica. | shipped | [#27](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/27) |
| 26 | 0000044-mcp-client-hardening | MCP client hardening | `agent-mcp` refuses redirects, maps slow and odd bodies to clear errors, and answers every call before it exits. | shipped | [#28](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/28) |
| 27 | 0000045-startup-settings | Startup settings | Empty or malformed settings stop startup or fall back to the documented default, in `sync-server` and the `canvas-web` build. | shipped | [#29](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/29) |
| 28 | 0000046-editor-input-fixes | Editor input fixes | Input method typing finishes words, Delete works after an edit, and a refusal other than `unauthorised` keeps the person signed in. | shipped | [#30](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/30) |
| 29 | 0000057-durable-stores | Durable stores | An edit whose store fails during a database outage stores once the database returns, and a stop that can't store exits non-zero with a JSON log. | shipped | [#31](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/31) |
| 30 | 0000058-size-check-cost | Size check cost | Typing on a board near the size cap costs little, so no board stalls the server. | shipped | [#32](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/32) |
| 31 | 0000056-timing-checks | Timing checks | The `canvas-web` timing tests warm up and take the best of several rounds, so runner noise no longer fails CI. | shipped | [#33](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/33) |
| 32 | 0000059-outage-answers | Outage answers | A key server or database outage answers as an outage, not `unauthorised`, so people stay signed in and agents see the right error. | shipped | [#34](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/34) |
| 33 | 0000060-token-checks | Token checks | A revoked token writes nothing once the revoke returns, person tokens need an expiry, a revoke closes with 4401, and the token path answers ids and methods as the spec says. | shipped | [#35](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/35) |
| 34 | 0000061-note-edit-limits | Note edit limits | An over-limit merged note stays editable, the editor opens fast on long histories, repeat commits stay exact, and unchanged text writes nothing. | shipped | [#36](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/36) |
| 35 | 0000062-http-body-limits | HTTP body limits | An oversized body always gets 413 and leaves the next request alone, and the spec and server count text the same way. | shipped | [#37](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/37) |
| 36 | 0000063-zoomed-out-controls | Zoomed-out controls | At any zoom, a press on a note drags or selects it and never deletes it. | shipped | [#38](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/38) |
| 37 | 0000064-voice-rebuild-gain | Voice rebuild gain | A rebuilt voice link plays at once, and signals for a closed link never reach its successor. | shipped | [#39](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/39) |
| 38 | 0000065-voice-test-limits | Voice test limits | The voice end-to-end tests read levels and link times with margins that runner noise can't break, so CI stays green. | shipped | [#41](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/41) |
| 39 | 0000037-offline-copy-per-account | Offline copy per account | Each account keeps its own offline copy of a board, so the next person on a browser never sees or sends another person's notes. | shipped | [#42](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/42) |
| 40 | 0000052-frame-src-self | Frame source self | The Content-Security-Policy allows the page's own frames, so silent sign-in renewal works. | shipped | [#43](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/43) |
| 41 | 0000053-presence-colour-check | Presence colour check | Presence accepts only real colour values, so no one can inject style text through a colour. | shipped | [#44](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/44) |
| 42 | 0000047-token-name-format-chars | Token name format characters | Agent token names refuse bidi controls, zero-width characters, and lone surrogates, so no agent name can mislead people. | shipped | [#45](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/45) |
| 43 | 0000040-stream-revoke-race | Stream revoke race | A revoke closes every event stream of its token, even one that opens during the revoke. | shipped | [#46](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/46) |
| 44 | 0000048-http-edge-answers | HTTP edge answers | The agent API answers upgrades, absolute-form requests, and cache headers as the spec says. | shipped | [#47](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/47) |
| 45 | 0000038-editor-text-on-board-switch | Editor text on board switch | A board switch keeps the text typed in the note editor. | shipped | [#48](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/48) |
| 46 | 0000054-voice-same-user-tabs | Voice same user tabs | One person in two tabs never links voice to themselves. | shipped | [#49](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/49) |
| 47 | 0000051-cursor-over-overlays | Cursor over overlays | A cursor over the note editor or delete button stays visible to others, and the voice listener stays put. | shipped | [#50](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/50) |
| 48 | 0000039-page-mode-wheel-zoom | Page-mode wheel zoom | Page-mode wheel events zoom the board by a full step. | shipped | [#51](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/51) |
| 49 | 0000049-note-text-overflow | Note text overflow | Long note text stays inside its note. | shipped | [#52](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/52) |
| 50 | 0000050-pixel-ratio-and-text-zoom | Pixel ratio and text zoom | The board follows the device pixel ratio, and note text stays sharp at high zoom. | shipped | [#53](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/53) |
| 51 | 0000033-agent-token-page | Agent token page | People issue and revoke agent tokens from a page in `canvas-web`. | shipped | [#54](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/54) |
| 52 | 0000066-keycloak-feature-tests | Keycloak feature tests | The token panel, offline copy, own-tab voice skip, and signed-in voice each pass a test against a real Keycloak. | shipped | [#56](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/56) |
| 53 | 0000067-turn-relay | TURN relay | Compose runs an optional TURN server, and a test proves calls connect through the relay alone. | shipped | [#58](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/58) |
| 54 | 0000068-cross-browser-suites | Cross-browser suites | The voice and sign-in suites run in Firefox and WebKit in CI. | shipped | [#59](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/59) |
| 55 | 0000069-board-load-check | Board load check | A load test with about 20 people checks sync and the voice link cap. | shipped | [#60](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/60) |
| 56 | 0000070-short-lived-turn-credentials | Short-lived TURN credentials | `sync-server` issues expiring TURN credentials, and the page fetches them before it joins voice. | shipped | [#62](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/62) |
| 57 | 0000072-board-soak-test | Board soak test | 50 to 100 clients edit one board for several minutes, with steady memory and stores. | shipped | [#63](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/63) |
| 58 | 0000073-browser-voice-load | Browser voice load | 6 to 8 real Chromium pages hold voice at once within the link cap. | shipped | [#64](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/64) |
| 59 | 0000074-relay-tls | Relay TLS | coturn also serves TURN over TLS, and the relay suite connects through a `turns:` URL. | shipped | [#66](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/66) |
| 60 | 0000075-credential-renewal | Credential renewal | The page fetches fresh TURN credentials before they expire and applies them to live links with no drop. | shipped | [#67](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/67) |
| 61 | 0000076-long-soak | Long soak | 100 clients edit one board for 10 minutes against PostgreSQL, with steady memory and stores. | shipped | [#68](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/68) |
| 62 | 0000077-board-history-compaction | Board history compaction | The server compacts or bounds board history, so the long soak shows flat heap after warm-up. | shipped | [#70](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/70) |
| 63 | 0000078-trusted-relay-certificate | Trusted relay certificate | CI makes a test CA, Chromium trusts it, and the TLS relay run checks the certificate with no ignore flag. | shipped | [#71](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/71) |
| 64 | 0000082-coverage-gate | Coverage gate | Each package measures unit coverage in CI with a floor, and ESLint runs type-aware rules such as `no-floating-promises`. | shipped | [#73](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/73) |
| 65 | 0000090-mutation-testing | Mutation testing | Stryker mutates each package's code, CI fails below a mutation score floor, and surviving mutants in core modules get tests. | shipped | [#74](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/74) |
| 66 | 0000083-server-hardening | Server hardening | Sockets close when their token expires, agent edits can't race a history reset, PostgreSQL calls time out, and in-memory maps stay bounded. | shipped | [#75](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/75) |
| 67 | 0000084-peer-input-bounds | Peer input bounds | `board-model` caps peer positions, names, and text. `agent-mcp` caps response bodies and validates notes before the agent sees them. Dead code in `notes.ts` goes. | shipped | [#76](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/76) |
| 68 | 0000085-voice-signalling-hardening | Voice signalling hardening | Voice drops stale answers, caps queued candidates, and limits link rebuilds per peer. | shipped | [#77](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/77) |
| 69 | 0000086-web-and-container-hardening | Web and container hardening | The web host sends `frame-ancestors` as a header, builds need a sync URL, images run unprivileged and pinned by digest, and Dependabot runs. | shipped | [#78](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/78) |
| 70 | 0000087-unit-test-gaps | Unit test gaps | Unit tests cover `sync.ts`, `auth.ts`, `signal.ts`, and `main.ts`, and CI runs the PostgreSQL tests. | shipped | [#88](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/88) |
| 71 | 0000092-relay-peer-limits | Relay peer limits | The relay refuses loopback, private, and other special peer addresses, with no TCP relay and with quotas. | shipped | [#91](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/91) |
| 72 | 0000093-sync-request-caps | Sync request caps | `sync-server` caps sync requests per connection and board connections per socket and per user. | shipped | [#92](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/92) |
| 73 | 0000094-voice-listener-visibility | Voice listener visibility | Everyone in voice is visible on the page, and person names lose control and bidirectional characters. | shipped | [#100](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/100) |
| 74 | 0000095-board-membership | Board membership | Each board has an owner and members. Only members open the board or issue its agent tokens. | shipped | [#101](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/101) |
| 75 | 0000096-registration-policy | Registration policy | The realm checks email, sets a password policy, and slows repeated failed sign-ins. | shipped | [#102](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/102) |
| 76 | 0000081-archive-retention | Archive retention | The history archive keeps a bounded number of rows per board. | shipped | [#103](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/103) |
| 77 | 0000089-owner-edit-rate-cap | Owner edit rate cap | The edit route caps calls per owner as well as per token. | shipped | [#104](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/104) |
| 78 | 0000097-repo-safeguards | Repository safeguards | CI runs a dependency audit and a secret scan, and the human gets a ready ruleset and steps for the settings. | shipped | [#105](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/105) |
| 79 | 0000079-idle-board-unload | Idle board unload | `sync-server` unloads a board with no connection once its last store succeeds. | shipped | [#106](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/106) |
| 80 | 0000088-multi-replica-revoke | Multi-replica revoke | A revoke closes agent sockets on every instance through PostgreSQL notifications. | shipped | [#107](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/107) |
| 81 | 0000080-accept-yjs-history-growth | Accept Yjs history growth | Closed with no change. The history reset of row 62 holds heap flat, so this fallback has no use. | dropped | - |
| 82 | 0000098-audit-fixes | Audit fixes | Calls and views survive a token refresh, failed resets keep edits, and note drags stay smooth. | shipped | [#94](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/94) |
| 83 | 0000114-proximity-model | Proximity model | A package holds the distance rules, position checks, and audio placement, and the whiteboard uses it with no change in behaviour. | shipped | [#109](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/109) |
| 84 | 0000115-proximity-server | Proximity service and SDK | Any app with Keycloak gets voice, positions, and text from one service and one SDK, and no one enters a space that the app didn't open to them. | shipped | [#110](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/110) |
| 85 | 0000116-spaces-and-tickets | Spaces and tickets | Each app owns its spaces, and its backend issues a one-time ticket for one person and one space. | dropped | merged into row 84 |
| 86 | 0000117-live-positions | Live positions | People in a space see who is there and where, and nobody outside it does. | dropped | merged into row 84 |
| 87 | 0000118-livekit-audio | LiveKit audio | The service issues audio tokens, speakers allow only listeners in range, and a removed person stays out. | dropped | merged into row 84 |
| 88 | 0000119-space-messages | Space messages | People and agents send text from a point, with the limits that Event Storming's chat has today. | dropped | merged into row 84 |
| 89 | 0000120-proximity-client | Proximity client | A browser SDK gives any app voice and text in a few calls. A sample page on another origin uses it in three browsers. | dropped | merged into row 84 |
| 90 | 0000121-whiteboard-on-service | Whiteboard on the service | The whiteboard's voice runs on the service, and sync-server holds no voice code. | shipped | [#111](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/111) |
| 91 | 0000122-shared-server-deployment | Shared server deployment | Compose files run the service beside another app's Caddy, Keycloak, and coturn. | shipped | [#112](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/112) |
| 92 | 0000123-service-load-check | Service load check | 20 people talk in one space, and a security review and measured limits land in the docs. | shipped | [#114](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/114) |
| 93 | 0000126-sdk-package | SDK package | An app in another repository installs the SDK from one file and follows one guide to voice. | shipped | [#115](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/115) |
| 94 | 0000127-app-owned-setup | App-owned setup | The deployment guides explain the sign-in, the public addresses, and which repository owns each part, so a rebuild brings every part back. | shipped | [#120](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/120) |
| 95 | 0000128-versioned-contract | Versioned contract | An app in another repository sees from one version whether an update breaks it, and CI refuses a breaking change without a new major version. | shipped | [#121](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/121) |
| 96 | 0000129-who-is-talking | Who is talking | A page can light up each person while they talk, out of the people it hears. People can turn, which changes what they hear and how others hear them. | shipped | [#122](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/122) |
| 97 | 0000130-voice-service-only | Voice service only | The board has a repository of its own, so this one holds the service, its SDK, and their contract. | shipped | [#123](https://github.com/martinmayer-tech/proximity-voice-service/pull/123) |
| 98 | 0000131-one-version | One version | The service, the SDK, and the contract share one version, so one number says whether an update breaks an app. | active | - |

## Change log

One line per change to the table after the first commit: `{ISO-8601 time}: {change} ({reason})`.

- 2026-12-11T00:05:13Z: roadmap written from the north star.
- 2026-12-11T00:05:25Z: 0000001-shared-canvas-skeleton set to active (first planned row).
- 2026-12-11T00:59:38Z: 0000001-shared-canvas-skeleton set to shipped (PR 1 squashed into main).
- 2026-12-11T00:59:54Z: 0000002-board-persistence set to active (first planned row).
- 2026-12-11T01:16:40Z: 0000002-board-persistence set to shipped (PR 2 squashed into main).
- 2026-12-11T01:16:49Z: 0000003-oidc-sign-in set to active (first planned row).
- 2026-12-11T03:02:37Z: 0000003-oidc-sign-in set to shipped (PR 3 squashed into main).
- 2026-12-11T03:02:51Z: 0000004-live-named-cursors set to active (first planned row).
- 2026-12-11T03:29:38Z: 0000004-live-named-cursors set to shipped (PR 4 squashed into main).
- 2026-12-11T03:29:47Z: 0000005-voice-chat-mesh set to active (first planned row).
- 2026-12-11T04:01:31Z: 0000005-voice-chat-mesh set to shipped (PR 5 squashed into main).
- 2026-12-11T04:01:43Z: 0000006-positional-audio set to active (first planned row).
- 2026-12-11T04:48:59Z: 0000006-positional-audio set to shipped (PR 6 squashed into main).
- 2026-12-11T04:49:16Z: 0000007-proximity-range set to active (first planned row).
- 2026-12-11T05:15:18Z: 0000007-proximity-range set to shipped (PR 7 squashed into main).
- 2026-12-12T00:29:38Z: rows 8 to 18 added for the next goal in the north star (ADR-0012).
- 2026-12-12T00:30:03Z: 0000022-workspace-eslint set to active (first planned row).
- 2026-12-12T00:41:08Z: 0000022-workspace-eslint set to shipped (PR 9 squashed into main).
- 2026-12-12T00:41:11Z: empty PR cells in rows 8 to 18 set to `-` (post-squash.mjs reads that form).
- 2026-12-12T00:41:18Z: 0000023-board-view-unit-tests set to active (first planned row).
- 2026-12-12T01:09:53Z: 0000023-board-view-unit-tests set to shipped (PR 10 squashed into main).
- 2026-12-12T01:09:59Z: 0000024-voice-peer-cap set to active (first planned row).
- 2026-12-12T01:20:37Z: 0000024-voice-peer-cap set to shipped (PR 11 squashed into main).
- 2026-12-12T01:20:41Z: 0000025-board-size-cap set to active (first planned row).
- 2026-12-12T01:38:46Z: 0000025-board-size-cap set to shipped (PR 12 squashed into main).
- 2026-12-12T01:38:55Z: 0000026-production-build-hardening set to active (first planned row).
- 2026-12-12T01:59:46Z: 0000026-production-build-hardening set to shipped (PR 13 squashed into main).
- 2026-12-12T02:00:00Z: 0000027-note-deletion set to active (first planned row).
- 2026-12-12T02:15:25Z: 0000027-note-deletion set to shipped (PR 14 squashed into main).
- 2026-12-12T02:15:32Z: 0000028-failure-messages set to active (first planned row).
- 2026-12-12T02:32:57Z: 0000028-failure-messages set to shipped (PR 15 squashed into main).
- 2026-12-12T02:33:05Z: 0000029-bundle-split set to active (first planned row).
- 2026-12-12T02:48:22Z: 0000029-bundle-split set to shipped (PR 16 squashed into main).
- 2026-12-12T02:48:32Z: 0000030-agent-tokens set to active (first planned row).
- 2026-12-12T03:07:42Z: 0000030-agent-tokens set to shipped (PR 17 squashed into main).
- 2026-12-12T03:08:08Z: 0000031-agent-api set to active (first planned row).
- 2026-12-12T03:25:01Z: 0000031-agent-api set to shipped (PR 18 squashed into main).
- 2026-12-12T03:26:12Z: 0000032-agent-mcp set to active (first planned row).
- 2026-12-12T03:48:52Z: 0000032-agent-mcp set to shipped (PR 19 squashed into main).
- 2026-12-12T09:00:37Z: rows 19 to 21 added for the human's bug hunt request (ADR-0025).
- 2026-12-12T09:00:54Z: 0000034-note-text-integrity set to active (first planned row).
- 2026-12-12T09:17:24Z: 0000034-note-text-integrity set to shipped (PR 21 squashed into main).
- 2026-12-12T09:17:32Z: 0000035-api-edge-fixes set to active (first planned row).
- 2026-12-12T09:35:55Z: 0000035-api-edge-fixes set to shipped (PR 22 squashed into main).
- 2026-12-12T09:36:18Z: rows 21 to 28 set for the second bug hunt pass, with 0000036 moved to row 24 (ADR-0028).
- 2026-12-12T09:37:53Z: 0000041-event-stream-guards set to active (first planned row).
- 2026-12-12T09:54:02Z: 0000041-event-stream-guards set to shipped (PR 23 squashed into main).
- 2026-12-12T09:54:08Z: 0000055-size-cap-estimate set to active (first planned row).
- 2026-12-12T10:07:16Z: 0000055-size-cap-estimate set to shipped (PR 24 squashed into main).
- 2026-12-12T10:07:18Z: 0000042-presence-ownership set to active (first planned row).
- 2026-12-12T10:23:17Z: 0000042-presence-ownership set to shipped (PR 25 squashed into main).
- 2026-12-12T10:25:01Z: 0000036-voice-link-recovery set to active (first planned row).
- 2026-12-12T10:41:35Z: 0000036-voice-link-recovery set to shipped (PR 26 squashed into main).
- 2026-12-12T10:42:14Z: 0000043-note-text-schema set to active (first planned row).
- 2026-12-12T10:56:33Z: 0000043-note-text-schema set to shipped (PR 27 squashed into main).
- 2026-12-12T14:32:55Z: 0000044-mcp-client-hardening set to active (first planned row).
- 2026-12-12T14:47:38Z: 0000044-mcp-client-hardening set to shipped (PR 28 squashed into main).
- 2026-12-12T14:48:20Z: 0000045-startup-settings set to active (first planned row).
- 2026-12-12T15:00:47Z: 0000045-startup-settings set to shipped (PR 29 squashed into main).
- 2026-12-12T15:00:55Z: 0000046-editor-input-fixes set to active (first planned row).
- 2026-12-12T15:14:53Z: 0000046-editor-input-fixes set to shipped (PR 30 squashed into main).
- 2026-12-13T03:18:53Z: rows 29 to 36 added for the third bug hunt pass, at the human's request to fix every finding (ADR-0037).
- 2026-12-13T03:20:22Z: 0000057-durable-stores set to active (first planned row).
- 2026-12-13T03:34:35Z: 0000057-durable-stores set to shipped (PR 31 squashed into main).
- 2026-12-13T03:34:59Z: backlog 0000056 promoted to row 37, since a timing flake failed CI on PR 27 and PR 31 (ADR-0037).
- 2026-12-13T03:34:59Z: 0000058-size-check-cost set to active (first planned row).
- 2026-12-13T03:45:37Z: 0000058-size-check-cost set to shipped (PR 32 squashed into main).
- 2026-12-13T03:45:39Z: 0000056-timing-checks moved to row 31, since the timing flake failed CI again on PR 32 (ADR-0037).
- 2026-12-13T03:45:46Z: 0000056-timing-checks set to active (first planned row).
- 2026-12-13T03:55:46Z: 0000056-timing-checks set to shipped (PR 33 squashed into main).
- 2026-12-13T03:55:52Z: 0000059-outage-answers set to active (first planned row).
- 2026-12-13T12:18:31Z: 0000059-outage-answers set to shipped (PR 34 squashed into main).
- 2026-12-13T12:18:33Z: 0000060-token-checks set to active (first planned row).
- 2026-12-13T12:29:34Z: 0000060-token-checks set to shipped (PR 35 squashed into main).
- 2026-12-13T12:29:37Z: 0000061-note-edit-limits set to active (first planned row).
- 2026-12-13T12:42:07Z: 0000061-note-edit-limits set to shipped (PR 36 squashed into main).
- 2026-12-13T12:42:09Z: 0000062-http-body-limits set to active (first planned row).
- 2026-12-13T12:53:49Z: 0000062-http-body-limits set to shipped (PR 37 squashed into main).
- 2026-12-13T12:53:51Z: 0000063-zoomed-out-controls set to active (first planned row).
- 2026-12-13T13:03:58Z: 0000063-zoomed-out-controls set to shipped (PR 38 squashed into main).
- 2026-12-13T13:04:00Z: 0000064-voice-rebuild-gain set to active (first planned row).
- 2026-12-13T13:14:02Z: 0000064-voice-rebuild-gain set to shipped (PR 39 squashed into main).
- 2026-12-15T03:19:27Z: rows 38 to 51 added from the open backlog at the human's request (ADR-0047).
- 2026-12-15T03:19:33Z: 0000065-voice-test-limits set to active (first planned row).
- 2026-12-15T03:30:29Z: 0000065-voice-test-limits set to shipped (PR 41 squashed into main).
- 2026-12-15T03:30:38Z: 0000037-offline-copy-per-account set to active (first planned row).
- 2026-12-15T03:39:59Z: 0000037-offline-copy-per-account set to shipped (PR 42 squashed into main).
- 2026-12-15T03:40:07Z: 0000052-frame-src-self set to active (first planned row).
- 2026-12-15T03:47:58Z: 0000052-frame-src-self set to shipped (PR 43 squashed into main).
- 2026-12-15T03:48:00Z: 0000053-presence-colour-check set to active (first planned row).
- 2026-12-15T03:57:18Z: 0000053-presence-colour-check set to shipped (PR 44 squashed into main).
- 2026-12-15T03:57:20Z: 0000047-token-name-format-chars set to active (first planned row).
- 2026-12-15T04:04:39Z: 0000047-token-name-format-chars set to shipped (PR 45 squashed into main).
- 2026-12-15T04:04:42Z: 0000040-stream-revoke-race set to active (first planned row).
- 2026-12-15T04:13:34Z: 0000040-stream-revoke-race set to shipped (PR 46 squashed into main).
- 2026-12-15T04:13:37Z: 0000048-http-edge-answers set to active (first planned row).
- 2026-12-15T04:23:27Z: 0000048-http-edge-answers set to shipped (PR 47 squashed into main).
- 2026-12-15T04:23:29Z: 0000038-editor-text-on-board-switch set to active (first planned row).
- 2026-12-15T04:33:37Z: 0000038-editor-text-on-board-switch set to shipped (PR 48 squashed into main).
- 2026-12-15T04:33:39Z: 0000054-voice-same-user-tabs set to active (first planned row).
- 2026-12-15T04:42:51Z: 0000054-voice-same-user-tabs set to shipped (PR 49 squashed into main).
- 2026-12-15T04:43:00Z: 0000051-cursor-over-overlays set to active (first planned row).
- 2026-12-15T04:51:22Z: 0000051-cursor-over-overlays set to shipped (PR 50 squashed into main).
- 2026-12-15T04:51:24Z: 0000039-page-mode-wheel-zoom set to active (first planned row).
- 2026-12-15T04:59:06Z: 0000039-page-mode-wheel-zoom set to shipped (PR 51 squashed into main).
- 2026-12-15T04:59:08Z: 0000049-note-text-overflow set to active (first planned row).
- 2026-12-15T05:07:28Z: 0000049-note-text-overflow set to shipped (PR 52 squashed into main).
- 2026-12-15T05:07:31Z: 0000050-pixel-ratio-and-text-zoom set to active (first planned row).
- 2026-12-15T05:16:30Z: 0000050-pixel-ratio-and-text-zoom set to shipped (PR 53 squashed into main).
- 2026-12-15T05:16:32Z: 0000033-agent-token-page set to active (first planned row).
- 2026-12-15T05:27:00Z: 0000033-agent-token-page set to shipped (PR 54 squashed into main).
- 2026-12-15T22:40:47Z: 0000066-keycloak-feature-tests added as planned (the human asked for real Keycloak tests, ADR-0062).
- 2026-12-15T22:40:51Z: 0000066-keycloak-feature-tests set to active (first planned row).
- 2026-12-15T22:55:45Z: 0000066-keycloak-feature-tests set to shipped (PR 56 squashed into main).
- 2026-12-16T21:14:51Z: rows 53 to 55 added as planned (third goal, ADR-0064).
- 2026-12-16T21:14:52Z: 0000067-turn-relay set to active (first planned row).
- 2026-12-16T21:28:42Z: 0000067-turn-relay set to shipped (PR 58 squashed into main).
- 2026-12-16T21:28:44Z: 0000068-cross-browser-suites set to active (first planned row).
- 2026-12-16T22:38:04Z: 0000068-cross-browser-suites set to shipped (PR 59 squashed into main).
- 2026-12-16T22:38:53Z: 0000069-board-load-check set to active (first planned row).
- 2026-12-16T22:58:10Z: 0000069-board-load-check set to shipped (PR 60 squashed into main).
- 2026-12-18T02:16:36Z: added rows 56 to 58 for the fourth goal (ADR-0068).
- 2026-12-18T02:17:51Z: 0000070-short-lived-turn-credentials set to active (first planned row).
- 2026-12-18T02:35:51Z: 0000070-short-lived-turn-credentials set to shipped (PR 62 squashed into main).
- 2026-12-18T02:36:00Z: 0000072-board-soak-test set to active (first planned row).
- 2026-12-18T03:05:44Z: 0000072-board-soak-test set to shipped (PR 63 squashed into main).
- 2026-12-18T03:05:46Z: 0000073-browser-voice-load set to active (first planned row).
- 2026-12-18T03:35:46Z: 0000073-browser-voice-load set to shipped (PR 64 squashed into main).
- 2026-12-19T05:28:22Z: added rows 59 to 61 for the fifth goal (ADR-0072).
- 2026-12-19T05:28:30Z: 0000074-relay-tls set to active (first planned row).
- 2026-12-19T05:49:58Z: 0000074-relay-tls set to shipped (PR 66 squashed into main).
- 2026-12-19T05:50:07Z: 0000075-credential-renewal set to active (first planned row).
- 2026-12-19T06:14:30Z: 0000075-credential-renewal set to shipped (PR 67 squashed into main).
- 2026-12-19T06:14:37Z: 0000076-long-soak set to active (first planned row).
- 2026-12-19T06:46:38Z: 0000076-long-soak set to shipped (PR 68 squashed into main).
- 2026-12-20T03:01:08Z: added rows 62 and 63 for the sixth goal (ADR-0076).
- 2026-12-20T03:57:05Z: 0000077-board-history-compaction set to active (first planned row).
- 2026-12-20T14:32:13Z: 0000077-board-history-compaction set to shipped (PR 70 squashed into main).
- 2026-12-20T14:32:35Z: 0000078-trusted-relay-certificate set to active (first planned row).
- 2026-12-20T15:02:19Z: 0000078-trusted-relay-certificate set to shipped (PR 71 squashed into main).
- 2026-12-20T19:01:18Z: 0000082-coverage-gate set to active (first planned row).
- 2026-12-20T19:02:06Z: added 0000090-mutation-testing after the coverage gate at the human's request. Coverage shows lines run, and mutation scores show whether tests catch faults.
- 2026-12-20T19:37:34Z: 0000082-coverage-gate set to shipped (PR 73 squashed into main).
- 2026-12-20T19:37:41Z: 0000090-mutation-testing set to active (first planned row).
- 2026-12-20T20:03:27Z: 0000084-peer-input-bounds also removes the unreachable branch in `notes.ts` that mutation testing found.
- 2026-12-20T21:11:44Z: 0000090-mutation-testing set to shipped (PR 74 squashed into main).
- 2026-12-20T21:11:49Z: 0000083-server-hardening set to active (first planned row).
- 2026-12-20T21:51:34Z: 0000083-server-hardening set to shipped (PR 75 squashed into main).
- 2026-12-20T21:51:48Z: 0000084-peer-input-bounds set to active (first planned row).
- 2026-12-20T22:46:04Z: 0000084-peer-input-bounds set to shipped (PR 76 squashed into main).
- 2026-12-20T22:46:09Z: 0000085-voice-signalling-hardening set to active (first planned row).
- 2026-12-20T23:19:23Z: 0000085-voice-signalling-hardening set to shipped (PR 77 squashed into main).
- 2026-12-20T23:19:24Z: 0000086-web-and-container-hardening set to active (first planned row).
- 2026-12-20T23:43:43Z: 0000086-web-and-container-hardening set to shipped (PR 78 squashed into main).
- 2026-12-20T23:43:43Z: 0000087-unit-test-gaps set to active (first planned row).
- 2026-12-21T00:16:13Z: 0000087-unit-test-gaps set to shipped (PR 88 squashed into main).
- 2026-12-25T09:48:28Z: the human approved the eighth goal. Rows 71 to 80 fix the security scan findings and clear the backlog, and row 81 closes 0000080 with no change (ADR-0088).
- 2026-12-25T09:49:52Z: 0000092-relay-peer-limits set to active (first planned row).
- 2026-12-25T10:17:26Z: 0000092-relay-peer-limits set to shipped (PR 91 squashed into main).
- 2026-12-25T10:17:55Z: 0000093-sync-request-caps set to active (first planned row).
- 2026-12-25T10:58:10Z: 0000093-sync-request-caps set to shipped (PR 92 squashed into main).
- 2026-12-25T10:58:15Z: 0000094-voice-listener-visibility set to active (first planned row).
- 2026-12-26T16:45:02Z: row 82 added for the ninth goal in the north star (ADR-0092).
- 2026-12-26T16:45:03Z: 0000098-audit-fixes set to active (first planned row).
- 2026-12-26T19:11:07Z: 0000098-audit-fixes set to shipped (PR 94 squashed into main).
- 2026-12-27T21:28:19Z: 0000094-voice-listener-visibility set to shipped (PR 100 squashed into main).
- 2026-12-28T00:04:33Z: 0000095-board-membership set to active (first planned row).
- 2026-12-28T00:53:15Z: 0000095-board-membership set to shipped (PR 101 squashed into main).
- 2026-12-28T00:53:22Z: 0000096-registration-policy set to active (first planned row).
- 2026-12-28T01:42:31Z: 0000096-registration-policy set to shipped (PR 102 squashed into main).
- 2026-12-28T01:42:37Z: 0000081-archive-retention set to active (first planned row).
- 2026-12-28T02:04:29Z: 0000081-archive-retention set to shipped (PR 103 squashed into main).
- 2026-12-28T02:04:38Z: 0000089-owner-edit-rate-cap set to active (first planned row).
- 2026-12-28T02:36:46Z: 0000089-owner-edit-rate-cap set to shipped (PR 104 squashed into main).
- 2026-12-28T02:36:47Z: 0000097-repo-safeguards set to active (first planned row).
- 2026-12-28T02:39:10Z: row 78 changed. The agent ships the CI checks and a ruleset file, and the human turns on the settings (ADR-0097).
- 2026-12-28T02:59:06Z: 0000097-repo-safeguards set to shipped (PR 105 squashed into main).
- 2026-12-28T02:59:06Z: 0000079-idle-board-unload set to active (first planned row).
- 2026-12-28T03:20:47Z: 0000079-idle-board-unload set to shipped (PR 106 squashed into main).
- 2026-12-28T03:20:48Z: 0000088-multi-replica-revoke set to active (first planned row).
- 2026-12-28T03:54:56Z: 0000088-multi-replica-revoke set to shipped (PR 107 squashed into main).
- 2026-12-28T05:49:30Z: the human approved the tenth goal. Rows 83 to 92 turn proximity chat into a service (ADR-0100).
- 2026-12-28T05:49:45Z: 0000114-proximity-model set to active (first planned row).
- 2026-12-28T06:11:08Z: 0000114-proximity-model set to shipped (PR 109 squashed into main).
- 2026-12-28T06:11:18Z: rows 85 to 89 moved into row 84. The human asked for speed and several subagents, and these parts share one contract (ADR-0102).
- 2026-12-28T06:11:18Z: 0000115-proximity-server set to active (first planned row).
- 2026-12-28T07:58:26Z: 0000115-proximity-server set to shipped (PR 110 squashed into main).
- 2026-12-28T07:58:31Z: 0000121-whiteboard-on-service set to active (first planned row).
- 2026-12-28T09:25:48Z: 0000121-whiteboard-on-service set to shipped (PR 111 squashed into main).
- 2026-12-28T09:25:48Z: 0000122-shared-server-deployment set to active (first planned row).
- 2026-12-28T10:35:31Z: 0000122-shared-server-deployment set to shipped (PR 112 squashed into main).
- 2026-12-28T10:35:31Z: 0000123-service-load-check set to active (first planned row).
- 2026-12-28T11:39:08Z: 0000123-service-load-check set to shipped (PR 114 squashed into main).
- 2026-12-28T11:39:08Z: row 93 added. The SDK was a private workspace package, so no other repository could install it.
- 2026-12-28T11:39:09Z: 0000126-sdk-package set to active (first planned row).
- 2026-12-28T12:18:19Z: 0000126-sdk-package set to shipped (PR 115 squashed into main).
- 2026-12-30T12:28:02Z: row 94 added. The human asked to document how the service joins an app, and to keep the Keycloak setup in the app's repository.
- 2026-12-30T12:28:02Z: 0000127-app-owned-setup set to active (first planned row).
- 2026-12-30T15:00:00Z: row 95 added. The human asked for a contract between this repository and the apps that use it.
- 2026-12-30T15:00:00Z: 0000128-versioned-contract set to active (first planned row).
- 2026-12-31T03:57:41Z: row 96 added. The human asked for a signal that shows who is talking, for person icons in Event Storming.
- 2026-12-31T03:57:41Z: 0000129-who-is-talking set to active (first planned row).
- 2026-12-31T04:20:46Z: row 96 grew. The human asked for turning, for the own ears and for the volume behind a speaker.
- 2026-12-31T06:12:29Z: rows 94 to 96 set to shipped.
- 2026-12-31T06:12:29Z: row 97 added. The human asked for a repository of its own for the board.
- 2026-12-31T06:12:29Z: 0000130-voice-service-only set to active (first planned row).
- 2026-12-31T07:10:05Z: row 97 set to shipped.
- 2026-12-31T07:10:05Z: row 98 added. The human asked for one version.
- 2026-12-31T07:10:05Z: 0000131-one-version set to active (first planned row).
