---
title: "Quirks: sync-server"
summary: "Records the known behaviours of sync-server that differ from what a reader might expect."
---
# Quirks

## Health reply relies on a falsy throw

`onRequest` writes the health reply and then throws `undefined`. Hocuspocus treats a falsy rejection as a sent response. A Hocuspocus upgrade that changes this rule can overwrite the reply or fail the request.

## Listening interface

The server listens on `127.0.0.1` by default. Compose sets `HOST` to `0.0.0.0` inside the container and publishes the port on `127.0.0.1` only.

## Memory mode

With `DATABASE_URL` unset, boards live only in memory and a restart loses them. The server logs a warning at start. Unit and end-to-end tests use this mode.

## Storage tests need TEST_DATABASE_URL

The PostgreSQL tests skip unless `TEST_DATABASE_URL` names an admin connection. Each test creates and drops its own database. CI sets the variable.

## Store timing

A store runs 2 s after the last edit and at most 10 s after the first unstored edit. A crash loses edits since the last store.

## Auth-disabled wins

`AUTH_DISABLED=true` wins over `OIDC_ISSUER`. That one variable opens the stack to clients with no token, so the server logs a warning at start.

## One awareness client per connection

Each connection binds the first awareness client id it sends. A client that sends states for a second id loses those states, and the log says `other-client`.

## Error log

`main.ts` logs one JSON line with `msg` `error` at level 50 for a failed listen, an uncaught exception, or an unhandled rejection. Then the process exits with code 1.
