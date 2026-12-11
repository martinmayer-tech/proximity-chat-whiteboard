---
title: "North Star Report"
summary: "What the agent built towards the north star, and what remains open."
---
# North Star Report

**Achieved:** 2026-12-11T05:15:51Z
**North star:** `plan/north-star.md`

## Summary

People share an infinite whiteboard, sign in through OpenID Connect, and see each other's named cursors. In voice, each person hears every voice from its cursor's direction, at a level that falls with distance. Voices beyond 2000 world units fall silent and their links close, so distant groups don't disturb each other.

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

## Stops

| Feature id | Stop | Resolution |
|-----------|------|-----------|
| 0000001-shared-canvas-skeleton | PR create failed with HTTP 422, because origin had no `main` branch | The human allowed the agent to push a new `main` from commit 9622079 |

## Open items

- 0000011: Note deletion (medium)
- 0000012: Split the canvas-web bundle (low)
- 0000013: Unit tests for the board view (low)
- 0000014: Add ESLint to the workspace (medium)
- 0000015: Content-Security-Policy for canvas-web (low)
- 0000016: Size cap for stored boards (medium)
- 0000019: Banner for a refused connection (medium)
- 0000020: Message when WebGL can't start (low)
- 0000021: Voice peer cap for a crowd (medium)
