---
title: "Feature Brief - 0000041-event-stream-guards"
summary: "A bad frame closes only its own event stream, each token holds at most five streams, and the token cap holds under parallel issues."
---
# Feature Brief - Event stream guards

## Business Goal

One agent token can stop the whole board server with one frame. Every person on every board loses their session. Streams and tokens also grow past their limits. Each gap breaks the promise that agent access stays inside its scope.

## Features

- US-001: As a person on a board, I want the server to stay up whatever an agent sends, so that my session survives.
- US-002: As an operator, I want each agent token to hold a bounded number of streams, so that one token can't load the server.
- US-003: As an operator, I want the 50-token cap to hold under parallel requests.

## Target Architecture

### Components

`sync-server`.

### Data Ownership

No change.

### Integration Points

None new.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- An `error` listener on each event stream socket.
- A close on the first inbound frame.
- A cap of 5 open streams per token.
- A count and insert in one step for token issues.

### Out of Scope

- The revoke race during an upgrade (backlog 0000040).
- Caps on the Hocuspocus WebSocket.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- The server keeps running after any frame on an event stream.

## Scenario Paths

- Happy path: an agent opens a stream, reads note lists, and closes it.
- Failure path: an agent sends a frame of 2000 bytes. Its stream closes with 1009, and `/healthz` still answers.

## Acceptance Criteria

1. A frame over 1 KiB closes only that stream, and the server keeps serving.
2. Any inbound frame closes the stream with code 1008.
3. A token's sixth open stream gets 429 `too-many-streams`.
4. Parallel token issues never leave more than 50 live tokens for one person.
