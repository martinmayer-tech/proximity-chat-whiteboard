---
title: "ADR 0100: Proximity chat service"
summary: "Proximity chat moves into its own service with a browser SDK. LiveKit carries the audio, Keycloak signs people in, and each app decides who enters its spaces."
status: "accepted"
component: "-"
version: "0.82.0"
---
# ADR-0100 - Proximity chat service

**Feature:** none (roadmap upkeep)
**Decided by:** agent, on a goal and a media server that the human chose
**Date:** 2026-12-28T05:49:30Z

## Context

The human wants proximity chat in other apps, first in Event Storming, which will drop its own voice and chat. A company with about 20 users may follow. Voice here needs a board connection, a board membership, and browser links that reach 8 people. The full design is in `plan/proximity-chat-service-design.md`.

## Decision

- **Parts:** `proximity-model` holds the shared rules. `proximity-server` checks people and holds live data. `proximity-client` is the browser SDK.
- **Audio:** LiveKit carries it, self-hosted. This replaces the direct links of ADR-0009 and ADR-0015 once row 90 ships.
- **Sign-in:** one Keycloak realm per deployment. An access token needs the audience `proximity-chat`, and its `azp` claim names the app.
- **Entry:** the app's backend issues a one-time ticket for one person and one space. An app can also open its spaces to everyone who signs in through it.
- **Who hears whom:** each speaker's browser gives LiveKit the list of people in range, and LiveKit enforces it.
- **Data:** the service has no database. A settings file lists the apps, and the rest is live data.
- **Removal:** a removed person's audio token still works for about a minute. The service removes them again if they return.
- **Order:** rows 83 to 92. The whiteboard keeps its old voice until row 90.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Direct browser links | No new container, and audio stays encrypted between browsers | Each person hears at most 8 others | 20 people in one place must all hear each other |
| The server subscribes each listener | One place decides | In a trial of LiveKit 1.14.1, no audio reached a listener without the subscribe permission | It doesn't work |
| Trust any signed-in person | No ticket | Anyone could enter any space by name | Only the app knows who may enter |

## Consequences

**Positive:**
- An app needs no WebRTC code.
- In the trial, 20 people who all heard each other used 0.15 of one core.

**Negative:**
- One more container and two more public ports.
- Whoever runs the server could listen to the audio.

**Risks:**
- A network that allows only port 443 blocks voice.
- A browser can claim a false position. Private talk needs its own space.
