# Changelog (0000121-whiteboard-on-service, 28 Dec 2026)

**Feature:** Whiteboard on the service
**Version:** 0.85.0
**PR:** pending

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

## Deviations

- pending

## Validation results

- pending

## Skipped phases

None
