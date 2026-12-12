---
title: "North Star Report"
summary: "What the agent built towards the north star, and what remains open."
---
# North Star Report

**Achieved:** 2026-12-12T03:49:21Z (first goal 2026-12-11T05:15:51Z)
**North star:** `plan/north-star.md`

## Summary

People share an infinite whiteboard, sign in through OpenID Connect, and see each other's named cursors. In voice, each person hears every voice from its cursor's direction, at a level that falls with distance. Voices beyond 2000 world units fall silent and their links close, so distant groups don't disturb each other.

The next goal is met as well. `sync-server` caps each board at 4 MiB, and each browser links at most 8 voices. The page sends a CSP, carries no test hooks in production, deletes notes, and explains refusals. CI lints the workspace, and the bundle loads in chunks. Agents work on boards through scoped tokens, the `/api/v1` API, and the `agent-mcp` tools.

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

## Stops

| Feature id | Stop | Resolution |
|-----------|------|-----------|
| 0000001-shared-canvas-skeleton | PR create failed with HTTP 422, because origin had no `main` branch | The human allowed the agent to push a new `main` from commit 9622079 |

## Open items

- 0000033: Agent token page in `canvas-web` (low)
