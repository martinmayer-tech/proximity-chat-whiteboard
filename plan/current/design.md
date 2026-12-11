# Design - 0000004-live-named-cursors

## Feature
- Problem: people on one board can't see where the others work, and later voice features need a position and name for each person.
- Adoption mode: standard-iterative (signal: `src/` holds three components and three archived runs)
- Feature ID: 0000004-live-named-cursors
- Discovery: see `plan/current/discovery.md` (raw discovery findings. Do not embed them here. This document records confirmed decisions only)
- Version: 0.4.0 (new capability, minor bump)

## Product Layer
- User stories:
  - US-001: As a developer, I want one presence schema and colour rule in board-model, so that server and browser agree on each field.
  - US-002: As a person, I want sync-server to set each cursor's name from the signed-in user, so that nobody can pose as me.
  - US-003: As a person, I see the others' cursors move with their names and colours, so that I can tell who works near me.
- Acceptance criteria confirmed: 5 (see `plan/current/feature-brief.md`)
- Constraints: the north-star notes put cursor positions on Yjs awareness over the Hocuspocus connection.
- Integrations: none new.

## Architecture Layer
- Latency target: `sync-server` relays a cursor update to a peer within 100 ms on localhost.
- Load target: `canvas-web` sends at most 20 cursor updates per second.
- Availability target: deferred. A local stack has no SLO.
- Security: `sync-server` checks every inbound awareness update in `beforeHandleAwareness`. It binds the first awareness client id of a connection and drops states for other ids. It overwrites `user` with the id and name from the connection context and a colour from `board-model`. It keeps only the `user` and `cursor` fields, drops a malformed cursor, and drops a state above 1024 bytes. Data class: internal. Personal data: the user id and display name, already shared by sign-in.
- Dev mode: with `AUTH_DISABLED=true`, the user id becomes `anonymous-{clientId}` and the name `Anonymous`. Colours then still differ.
- Data privacy: `sync-server` logs no cursor positions and no names.
- Observability: a dropped awareness state logs `presence-dropped` with the board name and reason, at level `warn`, once per connection and reason.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged. No new dependencies.
- Components:
  - `board-model`: exports the presence schema, `parseCursor`, `stampPresence`, and `colourForUser`.
  - `sync-server`: stamps and filters awareness states through `beforeHandleAwareness`.
  - `canvas-web`: sends the local cursor in world units and draws each remote cursor with a name label in the overlay layer.
- Data ownership: `sync-server` owns the awareness state of each board in memory. `canvas-web` owns its local cursor. Nothing stores presence.
- Configuration: none new.
- Dependency order: `board-model` schema, then `sync-server` stamping, then `canvas-web` cursors.
- Deployment: unchanged.
- API versioning: not applicable. The presence schema has a `v` field reserved for later.

## Component Paths
- src/board-model/
- src/sync-server/
- src/canvas-web/
- docs/
- plan/
- .github/workflows/
- product.yml
- package.json
- pnpm-lock.yaml

## Scope
- In: the presence schema and colour rule, stamped presence, and live named cursors. Also the `sync-server` doc fixes from backlog 0000017.
- Out: voice, proximity ranges, positional audio, avatars, selection highlights, and follow mode.
- Deferred: nothing.

## Assumptions
- Hocuspocus 4.10 runs `beforeHandleAwareness` before peers see an update - impact if wrong: a client could spoof a name.
- Playwright can open two browser contexts against one board in CI - impact if wrong: the two-person test runs in two pages of one context.

## Risks
- A client floods awareness updates. Likelihood medium, impact medium. Mitigation: the 1024-byte cap and the client throttle. A rate cap per connection stays out of scope.
- Cursor labels hide notes. Likelihood medium, impact low. Mitigation: the label ignores pointer events and sits beside the arrow.
- Clock drift makes awareness time out peers. Likelihood low, impact low. Mitigation: Hocuspocus removes a peer's state on disconnect.

## Dependencies
- Upstream: 0000003-oidc-sign-in provides the user in the connection context.
- Downstream: 0000006-positional-audio reads each peer's cursor position.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - presence-schema | ravintio-implement | Pure functions with unit tests |
| REQ-002 - stamped-presence | ravintio-implement | Server hook with integration tests over two providers |
| REQ-003 - live-cursors | ravintio-implement | Browser drawing with unit tests and a two-person Playwright test |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 11 Dec 2026 @ 03:05 AM UTC
