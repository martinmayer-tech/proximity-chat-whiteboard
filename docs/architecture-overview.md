# Architecture overview

> This doc describes the system as it is. Its manifest in `docs/manifest/` fixes its scope.

## System summary

Any app can give its people positions, voice, and text through this service (ADR-0100). A page joins a space through the SDK, `proximity-client`. Each voice comes from the place of its speaker and fades with distance. People sign in at the app's own Keycloak, and `proximity-server` checks each token. The app's backend decides who enters, with one-time tickets. LiveKit carries the audio. `contract/` holds what an app can count on (ADR-0108).

## Components

| Component | Type | Purpose | Status |
|-----------|------|---------|--------|
| `proximity-model` | component-pack | Holds the distance rules of voice (ADR-0101) | active |
| `proximity-server` | microservice | Gives any app live spaces with positions, voice tokens, and messages (ADR-0100, ADR-0102) | active |
| `proximity-client` | component-pack | The browser SDK of the service (ADR-0102) | active |

## Communication patterns

```mermaid
flowchart LR
    PC[proximity-client, in any app] -->|imports| X[proximity-model]
    PS[proximity-server] -->|imports| X
    B[The app's backend] -->|tickets and removals| PS
    PC -->|WebSocket, port 1300| PS
    PC <-->|WebRTC audio| L[LiveKit]
    PS -->|room API| L
    L -->|webhooks| PS
    PS -->|JWKS fetch| K[The app's Keycloak realm]
```

## Data ownership

| Data Store | Owner | Consumers |
|------------|-------|-----------|
| Live spaces, tickets, and recent messages, in memory only (ADR-0102) | `proximity-server` | `proximity-client` shows them |
| User accounts | The Keycloak of each app, external | `proximity-server` reads token claims |

## External dependencies

- LiveKit. `deploy/shared-server` runs it beside the service (ADR-0104).
- Keycloak, Caddy, and coturn. The app that shares the server owns them (ADR-0104).
- CI runs the audio rules against a real LiveKit, and rehearses the shared server (ADR-0102, ADR-0104).
- Live Board and Event Storming use the service from repositories of their own (ADR-0110).
