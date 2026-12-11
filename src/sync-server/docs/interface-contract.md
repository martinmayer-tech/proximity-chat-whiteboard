---
title: "Interface contract: sync-server"
summary: "Lists the WebSocket protocol, the HTTP health endpoint, the configuration, and the log messages."
---
# Interface contract

## WebSocket

- URL: `ws://{host}:{PORT}`. The server speaks the Hocuspocus protocol through `@hocuspocus/server`.
- Document name: `board:{id}`. The full name must match `^board:[a-z0-9-]{1,64}$`.
- The `onAuthenticate` hook refuses a name that fails the pattern, with reason `invalid-board-name`.
- A refused client lists no notes.

## HTTP

- `GET /healthz` returns status 200 with the body `ok`, as `text/plain`.

## Configuration

- `PORT` sets the listening port. The default is 1234.
- A value outside 0 to 65535 stops startup.

## Logs

Each log line is one JSON object written by `pino` to standard output. The `msg` field names the event.

- `connect`: `documentName`, `socketId`.
- `disconnect`: `documentName`, `socketId`, `clientsCount`.
- `refused`: `documentName`, cut to 70 characters. Level `warn`.
- `listening`: `port`.
- `stopping`: `signal`.
