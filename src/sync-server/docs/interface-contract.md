---
title: "Interface contract: sync-server"
summary: "Lists the WebSocket protocol, agent tokens, presence, the HTTP routes, space tickets, board members, the configuration, and the log messages."
---
# Interface contract

## WebSocket

- URL: `ws://{host}:{PORT}`. The server speaks the Hocuspocus protocol through `@hocuspocus/server`.
- Document name: `board:{id}`. The full name must match `^board:[a-z0-9-]{1,64}$`.
- The `onAuthenticate` hook refuses a name that fails the pattern, with reason `invalid-board-name`.
- The hook also refuses a browser `Origin` outside the allowlist, with reason `origin-not-allowed`. A client with no `Origin` header may connect.
- The server drops a WebSocket message larger than the board cap plus 64 KiB, so one message can carry a full board (ADR-0030).
- A board's encoded state stays within 4 MiB (ADR-0016). The server refuses an update that would grow it past that. It closes that document connection with reason `board-too-large`, and the client sees code 1000.
- After each store, the server compares the stored size with a rebuilt copy of the notes. At a ratio of 4, above 64 KiB, it resets the history after a 2-second edit pause. At a ratio of 8 it resets at once (ADR-0078). `HISTORY_RATIO`, `HISTORY_FORCE_RATIO`, `HISTORY_MIN_BYTES`, and `HISTORY_QUIET_MS` change these values.
- A reset closes every board connection with reason `board-reset`, and the client sees code 1000. Event streams close with code 4409. The client must drop its copy and load the board again.
- A sync step 1 makes the server encode the whole board, so it has caps (ADR-0090). Each socket may send 10 in 10 seconds, and each person 30 across sockets. Over a cap, the board connection closes with reason `sync-rate-limited`.
- A sync step 1 on a socket that holds more unsent bytes than the board cap closes the board connection with reason `slow-reader`.
- Each socket holds at most 8 board connections, and each person at most 32. A connection past a cap closes with reason `too-many-connections`. An agent token counts against its owner. With auth off, the shared `anonymous` id skips the person caps.
- The server refuses an update with a struct or delete from before a reset, with the same reason. While a reset runs, it refuses every update, and the note routes answer 409 `board-reset`. The edit route checks inside the write, so a 200 reply always means the edit stays (ADR-0083).
- Below 3/4 of the cap, a running estimate adds each update's bytes plus 32 for each struct and delete range. Past it, the server measures the real size once.
- After a measure, the estimate grows from the measured size. The server measures again only when the estimate would pass the cap (ADR-0039).
- An update that does not grow a full board still applies, so people can remove content.
- The hook refuses a missing or invalid access token with reason `unauthorised`, before the document loads.
- If the check can't run, the reason is `auth-unavailable` (ADR-0041). A key server error or a token store error causes it.
- A person who is not a member of the board gets reason `not-a-member`. A person who owns 200 boards and opens an unowned one gets `too-many-boards` (ADR-0093).
- A removal closes the person's connections to that board, and those of their agent tokens, with code 4403 and reason `not-a-member`. An agent socket stays open for its other boards.
- The server checks the membership again after a connection joins. If the check can't run, it tries twice more within a second, then closes with `auth-unavailable`.
- A refused client lists no notes.

## HTTP

- `GET /healthz` returns status 200 with the body `ok`, as `text/plain`. `HEAD` gets 200 with no body, and any other method gets 405. It sends `Cache-Control: no-store`.
- Any other path under `/api`, or an upgrade there that the event stream does not take, gets a JSON 404 `not-found`. An absolute-form request line routes by its path (ADR-0054).
- The `Bearer` scheme and the `application/json` media type match in any letter case.
- `POST`, `GET`, and `DELETE /api/v1/agent-tokens[/{id}]` issue, list, and revoke agent tokens. `openapi.yaml` describes each route, body, and status. `OPTIONS` answers a preflight, and answers to allowed origins carry `Access-Control-Allow-Origin` (ADR-0061).
- The token id path takes an id in any case. A method other than `DELETE` on it answers 405 (ADR-0042).
- `GET` and `POST /api/v1/boards/{id}/notes`, and `PATCH` and `DELETE /api/v1/boards/{id}/notes/{noteId}`, let agents read and edit notes.
- `/api/v1/boards/{id}/members[/{userId}]` and `/api/v1/boards/{id}/invites` serve board members to signed-in people.
- `GET /api/v1/boards/{id}/events` upgrades to the agent event stream.

## Board members

Each board has one owner and up to 99 other members (ADR-0093). The routes take a Keycloak access token. `openapi.yaml` describes each body and status.

- The first signed-in person to open a board with no recorded member owns it. Only the WebSocket claims a board. No HTTP route and no agent token does.
- `GET /members` gives the caller's role and the member list, owner first. Any member may read it.
- `POST /members` takes `{ invite }` and joins the board. A used, expired, cancelled, or unknown code gets 403 `invite-invalid`, and a full board 409 `board-full`. A person who already is a member keeps their role, and the code stays open.
- `DELETE /members/{userId}` removes a member and voids every open invite of the board. The owner can't leave and gets 409 `owner-stays`.
- `POST /invites` gives a code once. It lasts 7 days and admits one person. A board holds at most 20 open invites, and the next gets 409 `too-many-invites`.
- `DELETE /invites` voids every open invite of the board.
- Only the owner removes people and handles invites. A member gets 403 `not-owner`, and anyone else 403 `not-a-member`.
- A person may make 30 changes a minute over the `POST` and `DELETE` routes. The next one gets 429 `too-many-requests`.
- With auth off, every route answers 503 `membership-off`, and the server checks no membership.
- If the store can't answer, the routes give 503 `auth-unavailable`.

## Agent API

Agents read and edit notes with an agent token as a bearer token (ADR-0023). A person token gets 401.

- The board must be in the token's scope, or the route answers 403 `out-of-scope`.
- The token's owner must be a member of the board, or the route answers 403 `not-a-member` (ADR-0093).
- `POST`, `PATCH`, and `DELETE` need `write` access, or the route answers 403 `read-only`.
- A note body holds `x` and `y`, and may hold `w`, `h`, `text`, and `colour`. A change holds `text`, a position with `x` and `y`, or both.
- `text` holds at most 2,000 UTF-16 code units, so an emoji counts as 2 (ADR-0044).
- A body past its cap gets 413 `body-too-large` once the server has read and dropped the rest. Past 1 MiB, the server closes the connection (ADR-0044).
- The server applies each edit to a copy of the board through `board-model`. The size cap checks the update first, and an edit past it gets 413 `board-too-large`.
- A direct connection applies the update, so people on the board see it at once.
- A list reads a loaded board from memory, and an unloaded board from its stored state.
- Each token may make 20 requests per second on these routes and stream upgrades. All tokens of one person share 60. The next gets 429 `too-many-requests`.
- The note calls of one person may handle 8 MiB of board data per second (ADR-0096). An edit counts the whole board, because the server copies it. A read counts the notes, or the stored board if nobody has it open. The next call gets the same 429.
- With auth off, only the limit per token applies.
- Bodies may hold 16 KiB.
- The event stream needs the same checks on its upgrade, and refuses with an HTTP error and a JSON code. Once it registers, it checks the token again and closes with 4401 if a revoke landed meanwhile (ADR-0053). An outage closes it with 4503 `auth-unavailable`. A board in a history reset refuses the stream with 409 `board-reset` (ADR-0092).
- It sends `{ "type": "notes", "notes": [...] }` on open and after changes, at most 10 times per second. It takes no messages. Any data frame closes it with 1008 `no-messages`, and a frame over 1 KiB with 1009.
- A token holds at most 5 open streams (ADR-0029). The next upgrade gets 429 `too-many-streams`.
- A socket error closes only its own stream and logs `agent stream error` at `warn`.
- A revoke closes the token's streams with code 4401 and reason `token-revoked`.

## Agent tokens

People issue agent tokens through the routes above, with their Keycloak access token as a bearer token (ADR-0022). A token name holds visible text only (ADR-0052).

- A token is an HS256 JWT signed with `AGENT_TOKEN_SECRET`. Its claims are `iss` `sync-server`, `aud` `agent`, `sub` the owner, `jti` the token id, `boards`, `access`, and `exp`.
- A request names 1 to 20 unique board ids, access `read` or `write`, and an expiry of 1 to 90 days. The default expiry is 30 days.
- The person must be a member of every board they name, or the issue gets 403 `not-a-member` (ADR-0093).
- Each person holds at most 50 live tokens. The 51st request gets 409. The store counts and creates in one step, so parallel issues hold the cap.
- The issue response shows the token once, with `Cache-Control: no-store`. Lists show records only.
- An agent token, a missing token, or a bad token gets 401 on every route. A disallowed `Origin` gets 403.
- Without `AGENT_TOKEN_SECRET`, every route answers 503.
- On the WebSocket, an HS256 token goes to the agent check and any other token to the Keycloak check.
- The agent check needs a valid signature and a live record. The board must be in the token's scope. Otherwise the reason is `unauthorised`. A token store error gives `auth-unavailable`.
- A `read` token opens its boards read-only, so the server drops its document updates.
- The connection user is `{ userId: "agent:{id}", name, agentTokenId }`.
- A revoke closes each open WebSocket of the token with code 4401 and reason `token-revoked` (ADR-0042).
- A token past its expiry closes each WebSocket and event stream it opened, with code 4401 and reason `token-expired`. The page reconnects with a fresh token (ADR-0083).
- An open WebSocket takes a renewed token and moves its expiry, so the socket stays open (ADR-0092). The token must name the same user, agent token, and access.
- A renewed token that fails its check closes the board with code 4401 and reason `unauthorised`. If the check can't run, the old expiry stays, and the log holds `token renewal not checked`.
- The server checks one renewed token at a time on each connection, at most once a second. It keeps only the newest one that waits.
- An agent WebSocket gets a second token check once it joins the board. A revoked token closes it with 4401, and an outage with 4503 `auth-unavailable` (ADR-0092).
- A note write checks the token again after its body arrives. A revoke during the upload gets 401.

## Space tickets

`POST /api/v1/boards/{id}/space-ticket` gives a member a ticket for the voice space of the board (ADR-0103). The proximity service issues it, and the space has the name of the document, `board:{id}`.

- The answer is 201 `{ ticket, expiresAt }` with `Cache-Control: no-store`. The request has no body.
- An agent token, a missing token, or a bad token gets 401. A person who is no member, or a disallowed `Origin`, gets 403. The route never claims a board.
- The server checks the membership again after the ticket arrives, so a removal meanwhile gives 403 `not-a-member`.
- A person past 10 requests a minute gets 429 `rate-limited`. So does a person past a cap of the service.
- Without the settings of the service, or with auth off, the answer is 503 `space-tickets-off`. A failed or slow service or Keycloak gives 503 `space-unavailable` within 5 seconds.
- A removal through the member route also calls the service, which voids open tickets and ends the person's voice. The answer doesn't wait for it. A failed call repeats after 1 second, then after longer waits of up to 30 seconds. The tries end when one works or the person is a member again. A server that stops tries once more.
- A second `DELETE` of a person who has no role still answers 404. It also calls the service again, in case an earlier answer got lost.
- At most 1,000 removals wait for another try. A removal past that gets one try.

## Configuration

- A blank value counts as unset for every setting (ADR-0035).
- `PORT` sets the listening port. The default is 1234. Port 0 asks for a free port.
- A value outside 0 to 65535, or a value that isn't a whole number, stops startup.
- A bad setting logs `settings refused` with the setting names and exits 1.
- `HOST` sets the listening interface. The default is `127.0.0.1`. Compose sets `0.0.0.0` inside the container.
- `ALLOWED_ORIGINS` is a comma-separated list of browser origins. The default is `http://127.0.0.1:5173` and `http://localhost:5173`.
- `DATABASE_URL` is a `postgres:` or `postgresql:` URL of at most 2,048 characters. Any other value stops startup.
- With `DATABASE_URL` set, the server applies pending migrations, then listens. If PostgreSQL is unreachable, it logs `error` and exits 1.
- The pool holds at most 5 connections. A connection waits at most 5 s, and a query runs at most 10 s (ADR-0083).
- One more connection listens for revokes and removals from other servers on the same database. After each connect, it checks every open connection. A lost link connects again after 250 ms, then after longer pauses of up to 5 s (ADR-0099).
- With `DATABASE_URL` unset, boards live in a map inside the process until it ends (ADR-0027).
- `AGENT_TOKEN_SECRET` signs agent tokens. It needs 32 to 512 characters, or startup stops. Empty or unset turns agent tokens off.
- Without `DATABASE_URL`, agent token records live in memory, so a restart voids every agent token.
- `PROXIMITY_URL` is the internal `http` or `https` URL of the proximity service, and `PROXIMITY_CLIENT_SECRET` the secret of its backend client. One without the other stops startup. Both unset leave boards without voice (ADR-0103).
- `PROXIMITY_CLIENT_ID` is that client, `whiteboard-backend` by default.
- `AUTH_DISABLED=true` ignores these three settings.

## Token checks

- The client sends an access token from realm `whiteboard` as the Hocuspocus `token`.
- jose checks the RS256 signature against the realm JWKS, and the issuer, audience, and expiry. A token with no `exp` claim fails (ADR-0042).
- The connection context keeps `user` as `{ userId, name }`. `userId` comes from `sub`.
- `OIDC_ISSUER` sets the issuer. It must be an `http` or `https` URL. The server drops trailing slashes.
- A token passes with its issuer written with or without the trailing slash.
- `OIDC_AUDIENCE` sets the audience, default `sync-server`.
- `OIDC_JWKS_URL` sets the key URL. The default is `{issuer}/protocol/openid-connect/certs`.
- `OIDC_TOKEN_URL` sets where the server gets its own token for the proximity service. The default is `{issuer}/protocol/openid-connect/token`.
- With no `OIDC_ISSUER`, the server needs `AUTH_DISABLED=true` or it exits 1.
- `AUTH_DISABLED=true` wins over `OIDC_ISSUER`. The server then logs a warning and admits clients with no token.

## Presence

Clients send cursors as Yjs awareness states on the board connection. The `beforeHandleAwareness` hook checks each inbound update before peers see it (ADR-0008).

- Each connection binds the first awareness client id it sends. The hook drops states for any other id.
- A client id belongs to the first connection on the board that holds it, until that connection leaves (ADR-0031). The hook drops states and removals for an id that another connection holds, with reason `other-client`.
- A state that isn't a plain object drops as `malformed`, and the connection stays open.
- The hook replaces `user` with the connection user: `id`, `name`, and a colour from `colourForUser`.
- It keeps only `user` and `cursor`. It drops any state with a malformed cursor, and any state over 1024 bytes of JSON.
- Each connection may send 30 awareness updates per second (`AWARENESS_RATE_LIMIT`). Over the cap, the hook drops the update but keeps removals, so a leaving peer still disappears.
- With `AUTH_DISABLED=true`, the user id becomes `anonymous-{clientId}` and the name `Anonymous`.
- Nothing stores presence. Hocuspocus removes a state when its connection closes.

## Storage

- The server loads a board from `board_documents` when the first client opens it.
- It stores a board 2 s after the last edit, and at most 10 s after the first unstored edit.
- A failed store logs `store failed` with the board name. The board stays loaded, and the server retries the store every 5 s until it works (ADR-0038).
- A clean stop on `SIGINT` or `SIGTERM` stores every open board before exit.
- If a stop can't store a board, it logs `boards not stored` with the board names and exits 1.

## Logs

Each log line is one JSON object written by `pino` to standard output. The `msg` field names the event.

- `connect`: `documentName`, `socketId`, `userId`. The log never holds the token or the name.
- `disconnect`: `documentName`, `socketId`, `clientsCount`.
- `refused`: `documentName`, cut to 70 characters, or `reason` `unauthorised`, `auth-unavailable`, `not-a-member`, or `too-many-boards`. A size refusal logs `documentName` and `reason` `board-too-large`, once per connection. Level `warn`.
- `listening`: `port`.
- `stopping`: `signal`.
- `migrated`: `migration`, the id of each migration applied.
- `database ready`: `databaseHost`. The log never holds the full URL.
- `DATABASE_URL is unset, so boards live only in memory`: level `warn`.
- `database pool error`: `err`. Level `error`.
- `token checks on`: `issuer`.
- `AUTH_DISABLED is true, so any client can open any board`: level `warn`.
- `agent tokens`: `agentTokens` `on` or `off`. The log never holds the secret.
- `agent token issued` and `agent token revoked`: `userId` and `tokenId`. The log never holds a token.
- `agent token route failed`: `err`. Level `error`.
- `board members`: `userId`, `documentName`, `action`, and `memberId` for a removal. The action is `join`, `remove`, `invite`, or `cancel-invites`. The log never holds a code or a name.
- `revocation listener ready` and `revocation listener lost`, the latter with `reason`. `bad revocation notice` marks a message that the server ignored.
- `member route failed`: `err`. Level `error`.
- `agent edit`: `tokenId`, `documentName`, and `action` `create`, `update`, or `delete`. The log never holds note text.
- `agent stream open` and `agent stream closed`: `tokenId` and `documentName`.
- `agent route failed` and `agent stream failed`: `err`. Level `error`.
- `presence-dropped`: `documentName` and `reason` `malformed`, `other-client`, or `too-large`. Level `warn`. It logs once per connection and reason, with no names or positions.
- `rate-limited`: `documentName` and `kind` `awareness`. Level `warn`. It logs once per connection.
- `space tickets`: `spaceTickets` `on` or `off`.
- `proximity call failed`: `step` `token`, `ticket`, or `removal`, and `reason`, a status or an error code. Level `warn`. The log never holds a token, a ticket, or the secret.
- `space removal still open`: `space` and `userId`. Level `error`, once after 10 minutes. The tries go on.
- `space removal lost at stop`: `space` and `userId`. Level `error`. The last try at a stop failed, so the person may still be in voice.
- `too many open space removals`: `open`. Level `error`. The removal got one try only.
- `space ticket route failed`: `err`. Level `error`.
