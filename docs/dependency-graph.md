# Dependency graph

```mermaid
flowchart TD
    W[canvas-web] --> M[board-model]
    W --> X[proximity-model]
    S[sync-server] --> M
    W -.->|WebSocket at run time| S
    S -.->|pg at run time| P[(PostgreSQL 16)]
    W -.->|OIDC at run time| K[Keycloak 26.4]
    S -.->|JWKS at run time| K
    W --> PC[proximity-client]
    S -.->|tickets and removals| PS
    PC --> X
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
- `sync-server` imports `board-model` presence functions to stamp each awareness state. It connects to PostgreSQL 16 at run time. It asks `proximity-server` for tickets and removals (ADR-0103). Its soak suite forks a client process (ADR-0070).
- `canvas-web` imports `board-model` for notes and to read presence. It connects to `sync-server` at run time. It signs people in at Keycloak. It imports `proximity-client` for board voice, and loads its audio code only on a voice join (ADR-0103).
- `sync-server` fetches the realm keys from Keycloak at run time.
- `sync-server` imports `board-model` note functions for the agent routes. It uses `ws` for the agent event stream (ADR-0023).
- `agent-mcp` imports no component at run time. An MCP client starts it over stdio, and it calls the `sync-server` note routes (ADR-0024). Its tests import `board-model` and the `sync-server` agent harness.
- Agents reach `sync-server` over HTTP and WebSocket under `/api/v1`, with an agent token (ADR-0022).
- In voice, each browser sends its audio to LiveKit, which passes it to the listeners that the speaker's page allows. No browser connects to another one.
- Each package has dev dependencies on `@vitest/coverage-v8` (ADR-0081) and Stryker (ADR-0082).
