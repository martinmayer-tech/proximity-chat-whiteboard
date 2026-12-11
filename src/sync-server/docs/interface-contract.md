---
title: "Interface contract: sync-server"
summary: "Lists the WebSocket protocol, the HTTP health endpoint, the configuration, and the log messages."
---
# Interface contract

## WebSocket

- URL: `ws://{host}:{PORT}`. The server speaks the Hocuspocus protocol through `@hocuspocus/server`.
- Document name: `board:{id}`. The full name must match `^board:[a-z0-9-]{1,64}$`.
- The `onAuthenticate` hook refuses a name that fails the pattern, with reason `invalid-board-name`.
- The hook also refuses a browser `Origin` outside the allowlist, with reason `origin-not-allowed`. A client with no `Origin` header may connect.
- The server drops a WebSocket message larger than 1 MiB.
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
- With no `OIDC_ISSUER`, the server needs `AUTH_DISABLED=true` or it exits 1. That mode admits clients with no token.

## Storage

- The server loads a board from `board_documents` when the first client opens it.
- It stores a board 2 s after the last edit, and at most 10 s after the first unstored edit.
- A clean stop on `SIGINT` or `SIGTERM` stores every open board before exit.

## Logs

Each log line is one JSON object written by `pino` to standard output. The `msg` field names the event.

- `connect`: `documentName`, `socketId`, `userId`. The log never holds the token or the name.
- `disconnect`: `documentName`, `socketId`, `clientsCount`.
- `refused`: `documentName`, cut to 70 characters, or `reason` `unauthorised`. Level `warn`.
- `listening`: `port`.
- `stopping`: `signal`.
- `migrated`: `migration`, the id of each migration applied.
- `database ready`: `databaseHost`. The log never holds the full URL.
- `DATABASE_URL is unset, so boards live only in memory`: level `warn`.
- `database pool error`: `err`. Level `error`.
- `token checks on`: `issuer`.
- `AUTH_DISABLED is true, so any client can open any board`: level `warn`.
