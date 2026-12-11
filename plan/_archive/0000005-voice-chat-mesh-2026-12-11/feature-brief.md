---
title: "Feature Brief - Voice chat"
summary: "People on one board talk over a WebRTC mesh, with signalling on the Hocuspocus connection."
status: "approved"
version: "0.1.0"
---
# Feature Brief - Voice chat

**Feature ID:** 0000005-voice-chat-mesh

## Business Goal

People on one board can see each other's cursors but can't talk. This feature adds voice over WebRTC between the people in voice on a board. `sync-server` relays only the signalling, so audio flows peer to peer. Later rows place each voice at its cursor and limit the hearing range.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Voice presence | As a person, I want to see who is in voice and who is muted, so that I know who can hear me | must-have | 1 |
| Signal relay | As a person, I want sync-server to pass voice signals only between voice peers on my board, so that strangers can't reach my browser | must-have | 1 |
| Voice mesh | As a person, I join voice, talk, mute, and leave, so that I can speak with the people on my board | must-have | 1 |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| `board-model` | library | existing | Defines the voice presence field and the signal message schema |
| `sync-server` | microservice | existing | Routes signals between voice peers and caps message rates |
| `canvas-web` | microfrontend | existing | Captures the microphone, runs the peer connections, and plays remote audio |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Voice presence in awareness, in memory | `sync-server` | relayed to the board's clients |
| Signals in transit | `sync-server` | the target connection only |
| Peer connections and media streams | `canvas-web` | the remote peer |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| `canvas-web` | `sync-server` | Hocuspocus stateless messages | Signal schema in `board-model` |
| `canvas-web` | `canvas-web` | WebRTC audio, peer to peer | Opus over SRTP |

## Stack

| Concern | Decision |
|---------|----------|
| Language | TypeScript |
| Runtime | Node.js 22 |
| Framework | Hocuspocus 4.10 |
| Frontend | React 19, browser WebRTC |
| Database | PostgreSQL 16, unchanged |
| ORM | none |
| Testing | Vitest, Playwright with a fake microphone |
| IaC | none |
| Cloud | none |
| Compute | Docker Compose, unchanged |
| CI | GitHub Actions |
| Build target | docker |

## Scope Boundaries

### In Scope
- A `voice` presence field with a muted flag.
- Signal routing in `sync-server` with shape, size, and peer checks.
- Rate caps on awareness updates and signals per connection (backlog 0000018).
- Join, leave, and mute in `canvas-web`, with one peer connection per voice peer.

### Out of Scope
- Positional audio and hearing range. Roadmap rows 6 and 7 cover them.
- A mesh size cap, video, speaking indicators, and TURN servers.

### Deferred
- Nothing deferred.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Latency | Two local peers receive each other's audio within 3 seconds of the second join | Playwright test with a fake microphone |
| Latency | `sync-server` relays a signal within 100 ms at the 95th percentile on localhost | Integration test timing |
| Security | A connection sends at most 30 awareness updates and 60 signals per second | Integration test |

## Scenario Paths

**Happy path:**

> Two signed-in people join voice on one board and hear each other within 3 seconds.

**First-run path:**

> The browser asks for the microphone on the first join. A person alone in voice waits with no peers.

**Error / sad path:**

> A blocked microphone shows a message and keeps the person out of voice. sync-server drops a bad or unsolicited signal.

**Cross-session continuity:**

> A peer that leaves or disconnects closes its peer connections. A reconnect rejoins voice only after a new click.

## Acceptance Criteria

- [ ] Two people in voice on one board receive each other's audio within 3 seconds.
- [ ] Mute stops sending audio, and peers see the person as muted.
- [ ] Leave, or a closed page, closes the peer connections on both sides.
- [ ] `sync-server` routes a signal only to one voice peer on the same board, with the sender id stamped.
- [ ] `sync-server` drops oversized, malformed, and over-rate messages.
- [ ] A blocked microphone shows a message and keeps the person out of voice.
