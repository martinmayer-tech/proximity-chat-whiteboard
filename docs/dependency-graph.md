# Dependency graph

```mermaid
flowchart TD
    W[canvas-web] --> M[board-model]
    W --> X[proximity-model]
    S[sync-server] --> M
    W -.->|WebSocket at run time| S
    S -.->|pg at run time| P[(PostgreSQL 16)]
    W -.->|OIDC at run time| K[Keycloak 26.4]
    W -.->|voice media, optional| T[coturn 4.6]
    S -.->|JWKS at run time| K
    W -.->|WebRTC audio at run time| W
    PC[proximity-client] --> X
    PS[proximity-server] --> X
    PC -.->|WebSocket at run time| PS
    PC -.->|voice media| L[LiveKit 1.14.1]
    PS -.->|room API| L
    PS -.->|JWKS at run time| K
    A[Agent] -.->|HTTP and WebSocket under /api/v1| S
    C[MCP client] -.->|stdio| G[agent-mcp]
    G -.->|HTTP under /api/v1| S
```

- `board-model` and `proximity-model` depend on no other component.
- `proximity-server` and `proximity-client` import `proximity-model` for distances and frame types. LiveKit carries their audio (ADR-0102).
- `canvas-web` imports `proximity-model` for the range and volume of voices (ADR-0101).
- `sync-server` imports `board-model` presence functions to stamp each awareness state. It imports `parseSignal` to check each voice signal. It connects to PostgreSQL 16 at run time. Its soak suite forks a client process (ADR-0070).
- `canvas-web` imports `board-model` for notes, to read presence, and to read relayed voice signals. It connects to `sync-server` at run time. It signs people in at Keycloak. It can send voice through a coturn relay (ADR-0065). Its relay check tests the relay peer limits in CI (ADR-0089).
- `sync-server` fetches the realm keys from Keycloak at run time.
- `sync-server` imports `board-model` note functions for the agent routes. It uses `ws` for the agent event stream (ADR-0023).
- `agent-mcp` imports no component at run time. An MCP client starts it over stdio, and it calls the `sync-server` note routes (ADR-0024). Its tests import `board-model` and the `sync-server` agent harness.
- Agents reach `sync-server` over HTTP and WebSocket under `/api/v1`, with an agent token (ADR-0022).
- In voice, each browser that runs `canvas-web` connects over WebRTC to each other voice peer within the hearing radius (ADR-0011). No media server sits between them.
- Each package has dev dependencies on `@vitest/coverage-v8` (ADR-0081) and Stryker (ADR-0082).
