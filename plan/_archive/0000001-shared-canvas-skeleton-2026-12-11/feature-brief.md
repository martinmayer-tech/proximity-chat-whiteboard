---
title: "Feature Brief - Shared infinite canvas"
summary: "The walking skeleton: two browsers share one live infinite board through sync-server."
status: "approved"
version: "0.1.0"
---
# Feature Brief - Shared infinite canvas

**Feature ID:** 0000001-shared-canvas-skeleton

## Business Goal

The north star needs people to meet on one infinite board before cursors and voice can place them. This feature ships the thinnest end-to-end board. Two browsers pan, zoom, and edit notes on one live Yjs document. Docker Compose runs the stack, and GitHub Actions tests it.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Board schema | As a developer, I read and write notes through one typed `board-model` API, so that every component agrees on the canvas schema | must-have | 1 |
| Sync server | As a person, I connect to a board by its name, so that everyone on that board shares one document | must-have | 1 |
| Infinite canvas | As a person, I pan and zoom an unbounded board, so that I can work anywhere on it | must-have | 1 |
| Live notes | As a person, I add, edit, and move notes that others see within 500 ms, so that we work on the same board | must-have | 1 |
| Run and CI | As a developer, I start the stack with one Compose command and CI runs every suite, so that each later feature lands on a tested base | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| `board-model` | component-pack | new | The Yjs canvas schema and its typed read and write functions |
| `sync-server` | microservice | new | Hosts each board's Yjs document over Hocuspocus WebSocket |
| `canvas-web` | microfrontend | new | Renders the board with PixiJS and edits it through `board-model` |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Board Yjs document (in memory) | `sync-server` | `canvas-web` replicates it through Hocuspocus |
| Canvas schema (`notes` root) | `board-model` | `canvas-web`, `sync-server` (read) |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| `canvas-web` | `sync-server` | WebSocket | Hocuspocus protocol at `ws://{host}:1234`, document name `board:{boardId}` |
| `canvas-web` | `board-model` | in-process | TypeScript API in `src/board-model/src/index.ts` |

## Stack

| Concern | Decision |
|---------|----------|
| Language | TypeScript |
| Runtime | Node.js 22 |
| Framework | Hocuspocus 4.10 |
| Frontend | React 19 with Vite, PixiJS 8 |
| Database | none in this feature |
| ORM | none |
| Testing | Vitest, Playwright |
| IaC | none |
| Cloud | none |
| Compute | Docker Compose |
| CI | GitHub Actions |
| Build target | docker |

## Scope Boundaries

### In Scope
- pnpm workspace with `board-model`, `sync-server`, and `canvas-web`.
- Pan, zoom, add a note, edit its text, and drag it.
- A connection banner and reconnect with backoff.
- Docker Compose and a GitHub Actions app workflow.

### Out of Scope
- Sign-in, cursors, voice, and the agent API.

### Deferred
- Durable storage and the offline copy. A server restart loses the board until 0000002-board-persistence ships.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Latency | A note change reaches a second browser within 500 ms at p95 | Playwright measures 20 edits across two pages on the local stack |
| Availability | Not constrained in this feature | Local stack only |
| Throughput | 10 clients on one board | Integration test with 10 provider clients |
| Security | No auth until row 3. Ports bind to 127.0.0.1 in Compose | Compose file review in P3 |

## Constraints and Assumptions

### Constraints
- The north-star Limits table fixes the stack.

### Assumptions
- WebGL is available in the test browser. Headless Chromium provides it through SwiftShader.

## Scenario Paths

**Happy path:**

> A person opens the board, double-clicks to add a note, types text, and drags it. A second browser shows the same note within 500 ms.

**First-run path:**

> A fresh board shows an empty canvas with a hint to double-click and add a note.

**Error / sad path:**

> If sync-server is down, the page shows "Disconnected, retrying" and reconnects with backoff. Local edits merge on reconnect.

**Cross-session continuity:**

> The board lives in server memory while one client stays connected. A server restart loses it until row 2.

## Acceptance Criteria

- [ ] `board-model` creates, edits, moves, and lists notes, and rejects invalid input.
- [ ] Two clients on one board name converge on the same notes. Clients on different names stay apart.
- [ ] The canvas pans by drag and zooms by wheel around the pointer, within 0.1x to 8x.
- [ ] A note added, edited, or moved in one browser appears in a second within 500 ms at p95.
- [ ] The page shows a banner while disconnected and clears it on reconnect.
- [ ] `docker compose up` serves the board, and CI runs unit, integration, and end-to-end suites.
