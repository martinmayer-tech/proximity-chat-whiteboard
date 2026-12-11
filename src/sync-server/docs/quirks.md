---
title: "Quirks: sync-server"
summary: "Records the known behaviours of sync-server that differ from what a reader might expect."
---
# Quirks

## Health reply relies on a falsy throw

`onRequest` writes the health reply and then throws `undefined`. Hocuspocus treats a falsy rejection as a sent response. A Hocuspocus upgrade that changes this rule can overwrite the reply or fail the request.

## Listening interface

The server listens on `127.0.0.1` by default. Compose sets `HOST` to `0.0.0.0` inside the container and publishes the port on `127.0.0.1` only.

## Boards live in memory

A restart loses every board until 0000002-board-persistence ships.

## Error log

`main.ts` logs one JSON line with `msg` `error` at level 50 for a failed listen, an uncaught exception, or an unhandled rejection. Then the process exits with code 1.
