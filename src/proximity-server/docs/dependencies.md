---
title: "Proximity server dependencies"
summary: "The libraries and services that proximity-server needs."
---
# Dependencies

## Runtime

- `proximity-model` for distances, points, and frame types.
- `jose` 6.3.1 checks Keycloak tokens.
- `ws` 8.23.2 serves the sockets.
- `zod` 4.6.7 checks settings, bodies, and frames.
- `pino` 10.4.0 writes the logs.
- `livekit-server-sdk` 2.21.0 signs audio tokens, calls LiveKit, and checks its webhooks.

## Services

- Keycloak 26.4, for its public keys.
- LiveKit 1.14.1. Without it, the service has no voice.

## Consumers

- `proximity-client` joins spaces.
- App backends call the HTTP routes.
