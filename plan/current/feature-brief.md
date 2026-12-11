---
title: "Feature Brief - Live named cursors"
summary: "Each person sees the others' cursors with a name and colour on the shared board."
status: "approved"
version: "0.1.0"
---
# Feature Brief - Live named cursors

**Feature ID:** 0000004-live-named-cursors

## Business Goal

People on one board can't see where the others are working. Later features place each voice at its cursor. This feature shows every remote cursor with the person's name and colour. `sync-server` sets the name from the signed-in user, so a client can't claim another name.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Presence schema | As a developer, I want one presence schema and colour rule in board-model, so that server and browser agree on each field | must-have | 1 |
| Stamped presence | As a person, I want sync-server to set each cursor's name from the signed-in user, so that nobody can pose as me | must-have | 1 |
| Live cursors | As a person, I see the others' cursors move with their names and colours, so that I can tell who works near me | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| `board-model` | library | existing | Defines the presence fields, their checks, and the colour rule |
| `sync-server` | microservice | existing | Stamps the user on each awareness state and drops bad fields |
| `canvas-web` | microfrontend | existing | Sends the local cursor and draws the remote cursors |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Awareness state of each board, in memory | `sync-server` | relayed to the board's clients |
| Local cursor position | `canvas-web` | sent as awareness |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| `canvas-web` | `sync-server` | Yjs awareness over the Hocuspocus WebSocket | Presence schema in `board-model` |

## Stack

| Concern | Decision |
|---------|----------|
| Language | TypeScript |
| Runtime | Node.js 22 |
| Framework | Hocuspocus 4.10 |
| Frontend | React 19, PixiJS 8 |
| Database | PostgreSQL 16, unchanged |
| ORM | none |
| Testing | Vitest, Playwright |
| IaC | none |
| Cloud | none |
| Compute | Docker Compose, unchanged |
| CI | GitHub Actions |
| Build target | docker |

## Scope Boundaries

### In Scope
- A presence schema and colour rule in `board-model`.
- Server-side stamping of user id, name, and colour, with one awareness client per connection.
- Remote cursors with name labels in `canvas-web`, sent at most 20 times per second.
- The `sync-server` doc fixes from backlog 0000017.

### Out of Scope
- Voice, proximity ranges, and positional audio. Roadmap rows 5 to 7 cover them.
- Avatars, selection highlights, and follow mode.

### Deferred
- Nothing deferred.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Latency | `sync-server` relays a cursor update to a peer within 100 ms on localhost | Integration test timing |
| Load | `canvas-web` sends at most 20 cursor updates per second | Unit test on the throttle |
| Security | A presence state above 1024 bytes never reaches peers | Integration test |

## Scenario Paths

**Happy path:**

> Two signed-in people open one board. Each sees the other's cursor move, labelled with the right name and colour.

**First-run path:**

> A person alone on a board sees no remote cursors. A second person who joins appears at once.

**Error / sad path:**

> A client that sends a false name or a malformed cursor gets its name replaced and the bad cursor dropped.

**Cross-session continuity:**

> A peer that leaves loses its cursor on the other screens. A reconnect shows the cursor again on the next move.

## Acceptance Criteria

- [ ] A peer sees a remote cursor at the same world point, labelled with the person's name and colour.
- [ ] `sync-server` replaces a spoofed user id or name with the connection's user.
- [ ] `sync-server` drops a malformed cursor, an unknown field, and a state above 1024 bytes.
- [ ] A cursor disappears when its peer disconnects or its pointer leaves the canvas.
- [ ] `canvas-web` sends at most 20 cursor updates per second.
