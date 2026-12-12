---
title: "Interface contract: sync-server"
summary: "Lists the WebSocket protocol, presence, voice signals, the HTTP health endpoint, the configuration, and the log messages."
---
# Interface contract

## WebSocket

- URL: `ws://{host}:{PORT}`. The server speaks the Hocuspocus protocol through `@hocuspocus/server`.
- Document name: `board:{id}`. The full name must match `^board:[a-z0-9-]{1,64}$`.
- The `onAuthenticate` hook refuses a name that fails the pattern, with reason `invalid-board-name`.
- The hook also refuses a browser `Origin` outside the allowlist, with reason `origin-not-allowed`. A client with no `Origin` header may connect.
- The server drops a WebSocket message larger than 1 MiB.
- A board's encoded state stays within 4 MiB (ADR-0016). The server refuses an update that would grow it past that. It closes that document connection with reason `board-too-large`, and the client sees code 1000.
- An update that does not grow a full board still applies, so people can remove content.
- The hook refuses a missing or invalid access token with reason `unauthorised`, before the document loads.
- A refused client lists no notes.

## HTTP

- `GET /healthz` returns status 200 with the body `ok`, as `text/plain`.

## Configuration

- `PORT` sets the listening port. The default is 1234.
- A value outside 0 to 65535 stops startup.
- `HOST` sets the listening interface. The default is `127.0.0.1`. Compose sets `0.0.0.0` inside the container.
- `ALLOWED_ORIGINS` is a comma-separated list of browser origins. The default is `http://127.0.0.1:5173` and `http://localhost:5173`.
- `DATABASE_URL` is a `postgres:` or `postgresql:` URL of at most 2,048 characters. Any other value stops startup.
- With `DATABASE_URL` set, the server applies pending migrations, then listens. If PostgreSQL is unreachable, it logs `error` and exits 1.
- With `DATABASE_URL` unset, boards live only in memory.

## Token checks

- The client sends an access token from realm `whiteboard` as the Hocuspocus `token`.
- jose checks the RS256 signature against the realm JWKS, and the issuer, audience, and expiry.
- The connection context keeps `user` as `{ userId, name }`. `userId` comes from `sub`.
- `OIDC_ISSUER` sets the issuer. `OIDC_AUDIENCE` sets the audience, default `sync-server`.
- `OIDC_JWKS_URL` sets the key URL. The default is `{issuer}/protocol/openid-connect/certs`.
- With no `OIDC_ISSUER`, the server needs `AUTH_DISABLED=true` or it exits 1.
- `AUTH_DISABLED=true` wins over `OIDC_ISSUER`. The server then logs a warning and admits clients with no token.

## Presence

Clients send cursors and voice states as Yjs awareness states on the board connection. The `beforeHandleAwareness` hook checks each inbound update before peers see it (ADR-0008).

- Each connection binds the first awareness client id it sends. The hook drops states for any other id.
- The hook replaces `user` with the connection user: `id`, `name`, and a colour from `colourForUser`.
- It keeps only `user`, `cursor`, and `voice`. It drops any state with a malformed cursor or voice, and any state over 1024 bytes of JSON.
- Each connection may send 30 awareness updates per second (`AWARENESS_RATE_LIMIT`). Over the cap, the hook drops the update but keeps removals, so a leaving peer still disappears.
- With `AUTH_DISABLED=true`, the user id becomes `anonymous-{clientId}` and the name `Anonymous`.
- Nothing stores presence. Hocuspocus removes a state when its connection closes.

## Voice signals

Voice peers send WebRTC signals as Hocuspocus stateless messages on the board connection. The `onStateless` hook routes each one (ADR-0009).

- A client sends `{ t: "signal", to, data }`, where `to` is the target awareness client id. `board-model` `parseSignal` checks it.
- The hook sends the target `{ t: "signal", from, data }`. `from` is the client id bound to the sender's connection.
- Only the one other connection on the same board with client id `to` receives it.
- The hook drops a signal above 16384 bytes, of the wrong shape, or with no target. It does not parse SDP.
- It drops a signal unless both the sender and the target hold a non-null `voice` presence.
- Each connection may send 60 signals per second (`SIGNAL_RATE_LIMIT`). The hook drops the rest.
- Nothing stores signals.

## Storage

- The server loads a board from `board_documents` when the first client opens it.
- It stores a board 2 s after the last edit, and at most 10 s after the first unstored edit.
- A clean stop on `SIGINT` or `SIGTERM` stores every open board before exit.

## Logs

Each log line is one JSON object written by `pino` to standard output. The `msg` field names the event.

- `connect`: `documentName`, `socketId`, `userId`. The log never holds the token or the name.
- `disconnect`: `documentName`, `socketId`, `clientsCount`.
- `refused`: `documentName`, cut to 70 characters, or `reason` `unauthorised`. A size refusal logs `documentName` and `reason` `board-too-large`, once per connection. Level `warn`.
- `listening`: `port`.
- `stopping`: `signal`.
- `migrated`: `migration`, the id of each migration applied.
- `database ready`: `databaseHost`. The log never holds the full URL.
- `DATABASE_URL is unset, so boards live only in memory`: level `warn`.
- `database pool error`: `err`. Level `error`.
- `token checks on`: `issuer`.
- `AUTH_DISABLED is true, so any client can open any board`: level `warn`.
- `presence-dropped`: `documentName` and `reason` `malformed`, `other-client`, or `too-large`. Level `warn`. It logs once per connection and reason, with no names or positions.
- `signal-dropped`: `documentName` and `reason` `malformed`, `no-target`, or `not-in-voice`. Level `warn`. It logs once per connection and reason, with no signal content.
- `rate-limited`: `documentName` and `kind` `awareness` or `signal`. Level `warn`. It logs once per connection and kind.
