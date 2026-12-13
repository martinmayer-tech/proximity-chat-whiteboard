---
title: "North Star Report"
summary: "What the agent built towards the north star, and what remains open."
---
# North Star Report

**Achieved:** 2026-12-13T13:14:22Z (first goal 2026-12-11T05:15:51Z, next goal 2026-12-12T03:49:21Z)
**North star:** `plan/north-star.md`

## Summary

People share an infinite whiteboard, sign in through OpenID Connect, and see each other's named cursors. In voice, each person hears every voice from its cursor's direction, at a level that falls with distance. Voices beyond 2000 world units fall silent and their links close, so distant groups don't disturb each other.

The next goal is met as well. `sync-server` caps each board at 4 MiB, and each browser links at most 8 voices. The page sends a CSP, carries no test hooks in production, deletes notes, and explains refusals. CI lints the workspace, and the bundle loads in chunks. Agents work on boards through scoped tokens, the `/api/v1` API, and the `agent-mcp` tools.

Three bug hunt passes followed the next goal. They added 19 fix rows to the roadmap, and all 19 shipped. The fixes harden note text, tokens, outages, stores, body limits, zoomed-out controls, and voice link rebuilds.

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

## Stops

| Feature id | Stop | Resolution |
|-----------|------|-----------|
| 0000001-shared-canvas-skeleton | PR create failed with HTTP 422, because origin had no `main` branch | The human allowed the agent to push a new `main` from commit 9622079 |

## Open items

- 0000033: `canvas-web` has no page to issue or revoke agent tokens (low).
- 0000037: The IndexedDB copy keys on board name only, so a second account on one browser sees cached notes (medium).
- 0000038: A board switch throws away text typed in the note editor (low).
- 0000039: Page-mode wheel events barely zoom the board (low).
- 0000040: A revoke between the stream token check and socket registration leaves that stream open (low).
- 0000047: Agent token names accept bidi controls, zero-width characters, and lone surrogates (low).
- 0000048: Some HTTP edge requests get the wrong answer or no Cache-Control header (low).
- 0000049: Long note text runs past the note's edges (low).
- 0000050: The board keeps its first device pixel ratio, and note text blurs at high zoom (low).
- 0000051: A cursor over the note editor or delete button disappears for others (low).
- 0000052: The CSP `frame-src` leaves out `'self'` (low).
- 0000053: `readPresence` accepts any colour string (low).
- 0000054: One person in two tabs links voice to themselves (low).
