# Changelog (0000004-live-named-cursors, 11 DEC 2026)

**Feature:** Live named cursors
**Version:** 0.4.0
**PR:** [#4](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/4). The north-star skill sets the link in its post-merge commit.

## What changed

- `board-model` defines the presence schema: a user with id, name, and colour, and a cursor in world units. It adds cursor checks and a stable colour rule over 12 colours.
- `sync-server` stamps each awareness state with the connection user in `beforeHandleAwareness`.
- `sync-server` binds one awareness client id per connection. It drops malformed cursors, unknown fields, and states above 1024 bytes, and logs `presence-dropped` with no names.
- `canvas-web` sends its cursor at most 20 times per second and draws each remote cursor with an arrow and a name label.
- The `sync-server` docs state that `AUTH_DISABLED=true` wins over `OIDC_ISSUER` (backlog 0000017).

## Why

People on one board need to see who works where. Later voice features place each voice at its cursor.

## Deviations

- The sign-in e2e setup creates three users. The cursor test uses two of its own, because Keycloak refused one account that signed in from two workers at once.
- Four user colours changed during P2, so white labels reach a contrast ratio of 4.5.
- The size check counts UTF-8 bytes. A first version counted characters, and the P3 docs pass found it.

## Validation results

- 88 tests pass in a clean clone, with no skips: 29 `board-model`, 16 `canvas-web` unit, 31 `sync-server`, 9 end-to-end, 3 sign-in.
- Two signed-in browsers saw each other's named cursors. A client with a real token could not claim another name.
- The security review found no critical or high issue. `pnpm audit` found no known vulnerabilities. Backlog 0000018 tracks an awareness rate cap.

## Skipped phases

None
