---
title: "Plan for moving the whiteboard voice"
summary: "The files, tests, route, and risks of the move to the proximity service, from the row 90 planner."
---
# Plan for row 90: whiteboard voice on the service

I read the code and ran nothing. Paths are relative to `/home/user/proximity-chat-whiteboard`. `cw` = `src/canvas-web`, `ss` = `src/sync-server`, `ps` = `src/proximity-server`, `pc` = `src/proximity-client`.

## 1. Decisions

| Question | Recommendation |
|---|---|
| Space name | Use the document name, `board:{id}`. A bare id fails: `-x` is a valid board (`ss/src/server.ts:29`) but not a valid space (`ps/src/routes.ts:15`). The prefixed form always fits and is at most 70 characters. |
| When to connect | **At board open**, after the first `authenticated` event, which has claimed the board. People outside voice must see who listens (ADR-0091). |
| When to send positions | Only while voice isn't `off`, plus one `move` just before `joinVoice`. Peers with voice off never affect hearing (`pc/src/hearing.ts`). |
| Owner of the chat | `BoardPage`, not `Board`, so a history reset no longer ends a call. |
| Roster and labels | One entry per user id. Any unmuted tab wins. Join to awareness by `user.id`, since peer ids and awareness ids don't match. No cursor means "off board". |
| No sign-in | Show "Voice needs sign-in" and no button. |
| coturn | **Remove it from Compose.** LiveKit's `turn_servers` are commented out (`deploy/livekit/livekit.yaml:14-27`), and `peer-limits.conf` denies Compose's 127.0.0.1 node address. Row 91 rehearses with a real coturn. |

**What connecting at open costs**
- One idle socket per tab, with a ping every 30 s. LiveKit loads and rooms open only on voice join.
- Board unload stays the same, because the voice socket isn't on sync-server.
- The service allows 10 connections per person (sync-server allows 32), so an 11th tab has a board but no voice.
- `maxPeople` counts tabs. Raise it from 100 to 200 in `apps.json`.
- An app holds 1,000 open boards and 600 backend calls a minute. After a restart, more than 600 tabs reconnect in waves.

## 2. Voice tests without Keycloak

**The page needs no code change.** `oidc-client-ts` reads its session from `sessionStorage` (`cw/src/auth.ts:30`). A Playwright init script writes `oidc.user:{authority}:canvas-web` with a signed access token, `profile`, and `expires_at` one hour ahead. This should also work on the production build, so its CSP gets a real voice test.

**sync-server needs no test mode.** Point `OIDC_ISSUER`, `OIDC_JWKS_URL`, and the new `OIDC_TOKEN_URL` at the test stack.

**Separate config:** `cw/playwright.voice.config.ts` and `cw/e2e-voice/`. `webServer` applies to every project, so sharing the main config would make each board test need LiveKit.
- `e2e-voice/stack.ts` is one process on fixed ports. It runs `startIssuer()`, LiveKit, proximity-server, and sync-server with auth on.
- It adds a loopback helper: `POST /token` for client credentials and `GET /person` for person tokens. Person tokens need both audiences, `sync-server` and `proximity-chat`.
- It reads the real `deploy/proximity/apps.json` and replaces only the origins, so tests use the shipped distances.
- Boards have owners now, so a helper invites the second person through the API.
- One worker.

| Spec | Fate |
|---|---|
| `e2e/…voice-mesh` | Carries over: hear within 3 s, mute, leave, closed page, blocked microphone. Runs in all three browsers |
| `…voice-roster` | Carries over with real names |
| `…positional-voices` | Carries over on `debug.targets()` and `levels()` |
| `…range-mesh` | Changes: "no link" becomes "no received stream" |
| `…browser-voice-load` | Changes: 8 pages each hear 7 for 20 s. The cap-of-4 case goes |
| `…capped-mesh` | Goes: the cap of 8 becomes nearest 20, tested in `proximity-model` |
| `…no-test-hooks` | Changes: `__voice` exists only with a chat, so that half moves to the voice suite |
| `…live-cursors`, `…csp-board` | Stay |
| `e2e-auth/…signed-in-voice`, `…call-outlives-token` | Change to peer ids, against real Keycloak |
| `e2e-auth/…board-members` | Gains: a removal also ends voice |
| `e2e-turn/*`, `relay-check/*` | Go |
| New | Built page joins voice with no CSP violation. No sign-in shows the sentence. Voice returns after a service restart |

## 3. Units

Freeze these first:
- The route in section 4, and the space name.
- `Presence = {user, cursor}`. board-model exports `visibleName`.
- `window.__voice = {status, muted, peerId, people, hearing, levels, targets, stats}`.
- Script `e2e:voice`.

All four units merge together, since removing board-model exports breaks the page's type check alone.

**A. Server: `ss/**`, `src/board-model/**`**
- Add: `ss/src/proximity.ts` (service client), `ss/src/space-ticket-route.ts`, and tests.
- Change: `server.ts` (drop `relaySignal`, `onStateless`, `handleTurnRoute`), `settings.ts`, `startup.ts`, `main.ts`, `member-routes.ts`, board-model `presence.ts` and `index.ts`, presence, startup, and bounded-resources tests, OpenAPI, component docs.
- Rewrite `test-req-003-agents-out-of-voice`: an agent token gets no ticket.
- Delete: `signals.ts`, `turn-credentials.ts`, `board-model/src/signal.ts`, and their tests.

**B. Page: `cw/src/**` except C's tests, `vite.config.ts`, `Dockerfile`, `package.json`, `tsconfig.json`, `stryker.config.json`, `cw/docs`, `component.yml`, `pnpm-lock.yaml`**
- Add: `board-voice.ts` (join, retry, leave), `voice-position.ts`, `space-ticket.ts`, `VoiceBar.tsx`, and tests.
- Change: `App.tsx`, `cursors.ts`, `voice-roster.tsx`, `presence-return.ts`, `sync.ts`, `settings.ts`, `csp.ts`, `env.d.ts`, `bundle-report.ts`, and their tests.
- Delete: `voice.ts`, `voice-fakes.ts`, `range.ts`, `spatial.ts`, `signal-pacer.ts`, `turn-credentials.ts`, and the unit tests that import only these. Keep the behaviours of `same-user-tabs`, `cache-return`, `cancelled-join`, and `voice-roster` as tests of the new modules.

**C. Browser tests: `cw/e2e*`, `cw/relay-check`, `cw/playwright*.ts`, `cw/vitest.relay.config.ts`, `cw/scripts`**
- Add: `playwright.voice.config.ts`, `e2e-voice/*`.
- Change: `cross-browser.ts`, both existing configs, `test-req-001-cross-browser-projects.test.ts`. The auth config also starts LiveKit and proximity-server.
- Delete: everything relay, plus the unit tests `relay-secret`, `relay-peer-limits`, `relay-protocol`, `trusted-relay-certificate`, `tls-relay`, `long-relay-setup`.

**D. Deployment and repo docs: `docker-compose.yml`, `.github/`, `deploy/`, root `package.json`, root `docs/`, `plan/`**
- Delete `deploy/turn` and the `turn` service. Reword the `TURN_SECRET` comments in `livekit.yaml`.
- CI: fetch LiveKit in `e2e` and `cross-browser` before the voice and auth steps. Drop the TURN steps. **Add no job**: `test-req-002-protected-main` ties job names to the ruleset.
- Close backlog 0000108. Review 0000101. Write a new ADR that supersedes the mesh, relay, and credential ADRs.

## 4. New route

`POST /api/v1/boards/{id}/space-ticket`, no body, answers 201 `{ticket, expiresAt}` with `no-store`. Handle it where `handleTurnRoute` sits now, before the agent board routes.

| Status | Code |
|---|---|
| 401 | `unauthorised`, also for agent tokens |
| 403 | `origin-not-allowed`, `not-a-member` |
| 405 | `method-not-allowed` |
| 429 | `rate-limited`: 10 a minute per person, or passed on from the service |
| 503 | `space-tickets-off` (no settings, or auth off), `auth-unavailable`, `space-unavailable` |

- **Membership:** use `members.role()`, which never claims a board. **Check it again after the ticket arrives.** Otherwise a ticket issued right after a removal lets the person back in.
- **Timeouts:** one 5 s deadline covers Keycloak and the service. The page's fetch gets 8 s. Use `redirect: "error"`.
- **Token cache:** in memory, one shared request, renewed 30 s before `expires_in`. A 401 from the service drops it and retries once. After a Keycloak failure, wait 2 s before asking again.
- **Logs:** never a token, ticket, or secret.
- **Settings:** `PROXIMITY_URL` and `PROXIMITY_CLIENT_SECRET` (both or neither), `PROXIMITY_CLIENT_ID` (default `whiteboard-backend`), `OIDC_TOKEN_URL` (default from the issuer. Compose needs `keycloak:8080`). `AUTH_DISABLED=true` ignores them instead of stopping, because the Compose CI job sets it.

**Removal:** call `DELETE …/people/{userId}` from the member route only. `closeMember` also runs on every replica (`server.ts:697`). Answer 204 without waiting. Retry from 1 s up to 30 s until it works, and stop if the person is a member again.

## 5. CSP and build

- `VITE_PROXIMITY_URL`: blank means no voice. Give it no wildcard default.
- `VITE_LIVEKIT_URL`: must equal `LIVEKIT_PUBLIC_URL`. The page learns that address only at run time, so the CSP needs it at build time.
- `connect-src` gains the service's WebSocket origin, and LiveKit's `ws(s)` and `http(s)` origins. LiveKit's client calls a `validate` address when a connection fails.
- The image build fails if an operator sets only one of the two. Remove `VITE_ICE_*`.
- The Dockerfile must copy `proximity-client`.
- Pass `debug: import.meta.env.DEV` to `joinSpace`.
- **Chunk limit:** LiveKit's minified UMD file is 655,696 bytes, and the limit is 500,000 (`bundle-report.ts:8`). Measure first. If it is over, allow only that on-demand chunk, and test that the page never preloads it.

## 6. Operator notes

1. Set `WHITEBOARD_BACKEND_SECRET` and `LIVEKIT_API_SECRET`. An existing realm doesn't re-import, so add the `whiteboard-backend` client and the `proximity-chat` audience mapper on `canvas-web` by hand.
2. Set the new sync-server settings, and rebuild the page with the two new addresses.
3. List the page's origin in `apps.json`.
4. Open 7881/TCP and 7882/UDP, and proxy the service and LiveKit over TLS.
5. Remove `TURN_*` and `VITE_ICE_*`. Relay users must set LiveKit's `turn_servers`.
6. Deploy the service first, then server and page together. Open tabs need a reload.
7. State that audio now passes through the server, so its operator could listen.

## 7. Risks

- **First join gives up.** The SDK ends at once on `ticket-failed`, and after five tries on `unreachable`. The page needs its own backoff, and a retry on **Join voice**. Stop on `removed`, `origin-not-allowed`, and `unknown-app`.
- **Unmount during a join.** `joinSpace` can't be cancelled, so call `leave()` when it resolves late.
- **`chat.move` throws** past 1e9 units. Check the point first.
- **View-centre rule.** With no cursor yet, a camera move must also call `move`.
- **Names.** The service keeps zero-width characters that ADR-0091 strips. Pass roster names through `visibleName`.
- **Lost removal.** If sync-server stops during the retries, a modified client could stay in voice while its sign-in lasts.
- **Compose path untested.** That job runs with auth off. Add a step in the sync-server container that gets a ticket through `src/proximity.ts`. The image holds no `scripts/`.
- **Strict networks** lose the relay until an operator sets `turn_servers`.

### Critical Files for Implementation
- /home/user/proximity-chat-whiteboard/src/canvas-web/src/App.tsx
- /home/user/proximity-chat-whiteboard/src/sync-server/src/server.ts
- /home/user/proximity-chat-whiteboard/src/sync-server/src/member-routes.ts
- /home/user/proximity-chat-whiteboard/src/proximity-client/e2e/stack.ts
- /home/user/proximity-chat-whiteboard/.github/workflows/app-ci.yml
