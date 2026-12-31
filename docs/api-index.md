# API index

> Public interfaces per component.

## Endpoints

| Method | Path | Component | Description | Auth |
|--------|------|-----------|-------------|------|
| GET | `/api/v1/me` | `proximity-server` | Names the app (ADR-0102) | Keycloak token |
| WebSocket | `/api/v1/spaces/{space}/live` | `proximity-server` | Live space (ADR-0102) | Token and ticket |
| GET, POST, DELETE | `/api/v1/spaces/{space}/tickets`, `/people[/{userId}]`, `/messages` | `proximity-server` | For app backends (ADR-0102) | Backend token |
| POST | `/api/v1/livekit/webhook` | `proximity-server` | Events from LiveKit | LiveKit signature |

## Versioning strategy

Routes start at `/api/v1`. A breaking change moves to `/api/v2`.
