---
title: "Quirks: sync-server"
summary: "Records the known behaviours of sync-server that differ from what a reader might expect."
---
# Quirks

## Health reply relies on a falsy throw

`onRequest` writes the health reply and then throws `undefined`. Hocuspocus treats a falsy rejection as a sent response. A Hocuspocus upgrade that changes this rule can overwrite the reply or fail the request.

## Listens on all interfaces

The server listens on `0.0.0.0`. Compose publishes the host port on `127.0.0.1` only, so the host reaches the server through loopback alone. Running the image without Compose exposes the port to the network.

## Boards live in memory

A restart loses every board until 0000002-board-persistence ships.

## Error log

`main.ts` logs one JSON line with `msg` `error` at level 50 for a failed listen, an uncaught exception, or an unhandled rejection. Then the process exits with code 1.
