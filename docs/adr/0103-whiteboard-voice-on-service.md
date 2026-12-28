---
title: "ADR 0103: Whiteboard on the service"
summary: "The whiteboard joins the space of each board through the SDK, with a ticket from sync-server. The direct links and the signal relay go."
status: "proposed"
component: "canvas-web"
version: "0.85.0"
---
# ADR-0103 - Whiteboard on the service

**Feature:** 0000121-whiteboard-on-service
**Decided by:** agent
**Date:** 2026-12-28T07:58:37Z

## Context

ADR-0100 chose one voice service for every app. The whiteboard still had its own direct links, capped at 8 voices, with a signal relay and relay credentials in `sync-server`.

## Decision

- The space of a board is its document name, `board:{id}`.
- The page joins the space when the board opens, so people outside voice see who talks. It loads the audio code only on a voice join.
- `sync-server` issues tickets to members, with its own service account. It checks membership again after the ticket arrives.
- A removal calls the service from the member route, and tries again until it works.
- With no sign-in or no service, the page says why voice is off.
- The TURN route, its settings, and the Compose relay go. LiveKit gets its relay in row 91.
- This replaces ADR-0009, ADR-0015, ADR-0046, ADR-0056, ADR-0065, ADR-0069, ADR-0073, ADR-0074, ADR-0079, ADR-0085, and ADR-0089.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Join the space only with voice | Fewer idle sockets | People outside voice could not see who talks | ADR-0091 asks for that list |
| Keep the direct links as a fallback | Voice without the service | Two voice systems to test and secure | One system is the goal |
| Send the voice state through the board too | The roster stays as it is | Two sources can disagree | The service knows who is in voice |

## Consequences

**Positive:** everyone in range hears each other, and `sync-server` loses its voice code.

**Negative:** audio now passes through the server, so whoever runs it could listen.

**Risks:** networks that need a relay have no voice until row 91.
