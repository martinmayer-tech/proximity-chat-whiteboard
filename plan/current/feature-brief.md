---
title: "Feature Brief - Proximity range"
summary: "Voices beyond a hearing radius go silent, and their peer connections close."
status: "approved"
version: "0.1.0"
---
# Feature Brief - Proximity range

**Feature ID:** 0000007-proximity-range

## Business Goal

Every person in voice now hears every other voice on the board, however far away. Each browser also holds a peer connection to every voice peer. The north star asks that groups working far apart don't disturb each other. This feature adds a hearing radius. A voice fades to silence at the radius, and the link to a distant peer closes. People who move together still talk as one group.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Shared voice position | As a person, I want peers to know where I listen from even when my pointer leaves the board, so that both ends agree on our distance | must-have | 1 |
| Range rules | As a person, I want voices to fade out at a fixed radius, and links to open and close at set distances, so that range behaves the same for everyone | must-have | 1 |
| Range in the mesh | As a person, I want distant groups to be silent and unconnected, so that they don't disturb my group | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| `board-model` | library | existing | Adds an optional `position` to the voice presence schema |
| `canvas-web` | microfrontend | existing | Publishes the voice position, fades each voice by range, and opens or closes links by range |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Voice state in awareness, now with an optional position | `sync-server` | read by `canvas-web` |
| Range gain nodes and link state, in memory | `canvas-web` | nobody |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| `canvas-web` | `sync-server` | awareness | Presence schema in `board-model`, with `voice.position` added |
| `canvas-web` | browser | Web Audio API | One `GainNode` per voice after its panner |

## Stack

| Concern | Decision |
|---------|----------|
| Language | TypeScript |
| Runtime | browser and Node.js 22 |
| Framework | React 19 |
| Frontend | React 19, browser Web Audio and WebRTC |
| Database | unchanged |
| ORM | none |
| Testing | Vitest, Playwright with a fake microphone |
| IaC | none |
| Cloud | none |
| Compute | Docker Compose, unchanged |
| CI | GitHub Actions |
| Build target | docker |

## Scope Boundaries

### In Scope
- An optional, bounded `position` in the voice presence, written only while the cursor is null.
- Pure range functions: the position of a peer, the range gain, and the link decision with a gap between open and close.
- A gain node per voice that fades it to silence at 2000 units.
- Links that open within 2000 units and close beyond 2400 units, at both ends.

### Out of Scope
- A cap on links for a crowd in one place. Backlog entry 0000021 records it.
- Volume controls and a visible range ring.

### Deferred
- Nothing deferred.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Link open | A link carries audio within 3 s of a peer moving inside 2000 units, on localhost | Playwright test |
| Link close | A link closes within 1 s of a peer moving beyond 2400 units | Playwright test |
| Silence | A peer between 2000 and 2400 units plays at least 40 dB below its level at 300 units | Playwright level probe |

## Scenario Paths

**Happy path:**

> Two groups 3000 units apart hear only their own group. A person who walks over joins the other group's links.

**First-run path:**

> A person who joins voice before moving the pointer publishes the view centre, so near peers still connect.

**Error / sad path:**

> An offer from a peer out of range gets no answer. A peer with no position gets no link.

**Cross-session continuity:**

> A pointer leave keeps the last cursor as the voice position, so links stay open.

## Acceptance Criteria

- [ ] A voice peer beyond 2000 units has no link and makes no sound.
- [ ] A peer that moves inside 2000 units gets a link and is heard.
- [ ] A peer that moves beyond 2400 units loses its link.
- [ ] A pointer leave keeps the links of a person in range.
