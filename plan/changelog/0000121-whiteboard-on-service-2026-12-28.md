# Changelog (0000121-whiteboard-on-service, 28 Dec 2026)

**Feature:** Whiteboard on the service
**Version:** 0.85.0
**PR:** [#111](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/111)

## Before you upgrade

1. Set `WHITEBOARD_BACKEND_SECRET` and `LIVEKIT_API_SECRET`, if release 0.84.0 did not already have them.
2. If the realm `whiteboard` already exists, add the audience mapper and the backend client by hand. The steps are in `src/proximity-server/docs/interface-contract.md`.
3. Remove `TURN_*` and `VITE_ICE_*` from the environment.
4. Start the stack with `docker compose up -d --build --remove-orphans`, which also stops the old relay.
5. Ask people to reload open tabs.

The old relay is gone. People whose network blocks UDP 7882 and TCP 7881 have no voice until LiveKit has a relay. Set `turn_servers` in `deploy/livekit/livekit.yaml` for that.

## What changed

- Voice on a board now runs on the proximity service. Each person hears the nearest 20 people in range, where the limit was 8.
- A board's page gets a ticket from `sync-server`, which gives one to members only.
- When an owner removes a member, that person loses voice at once.
- Audio goes through LiveKit, no longer straight between browsers. People no longer see each other's network address, and whoever runs the server could listen.
- Voice needs sign-in. A stack with `AUTH_DISABLED=true` has none, and the page says so.
- The signal relay, the relay credentials, coturn, and their settings and tests are gone.

## Why

One voice system serves every app, the whiteboard included (ADR-0100, ADR-0103).

## Voice tests that went

- `capped-mesh`: the cap of 8 is gone. `proximity-model` tests the choice of the nearest 20.
- The cap-of-4 case of `browser-voice-load`, for the same reason.
- `e2e-turn` and `relay-check`: the relay they tested is gone. Row 91 tests a relay for LiveKit.
- Unit tests of link repair, signals, relay credentials, and relay certificates: their code is gone.

Every other voice test moved to `src/canvas-web/e2e-voice` or to a unit test of the new modules.

## Deviations

- Member and invite changes gained a cap of 30 a minute per person. Without it, one person could delay the removals of others.
- A removal never gives up. The plan stopped after 10 minutes.
- One person gets 10 tickets a minute, where the plan said 30. The service takes 1,200 ticket calls a minute per app.
- LiveKit's code is 613,084 bytes, above the page's limit of 500,000 for one file. That file alone gets 650,000, and the page loads it only on a voice join.
- The `compose` job of CI tries a refused image download twice more. The registry refused it twice in one day.
- A stream closes within 2 seconds past 2,400 units, where the old limit was 1. LiveKit ends the stream, and the voice is already silent from 2,000 units on.

## Validation results

- 1,317 unit tests, 41 board tests, and 18 voice tests passed in a clean clone.
- 391 `sync-server` tests passed with PostgreSQL 16.
- The voice tests passed in Firefox and WebKit, and the sign-in tests passed with a real Keycloak.
- The `compose` job got a ticket from inside the running stack.
- Two reviews found no way for a non-member to get a ticket. The agent fixed all 7 findings.

## Skipped phases

None
