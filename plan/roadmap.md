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
