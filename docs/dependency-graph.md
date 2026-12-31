# Dependency graph

```mermaid
flowchart TD
    PC[proximity-client] --> X[proximity-model]
    PS[proximity-server] --> X
    PC -.->|WebSocket at run time| PS
    PC -.->|voice media| L[LiveKit 1.14.1]
    PS -.->|room API| L
    PS -.->|JWKS at run time| K[Keycloak]
```

- `proximity-model` depends on no other component.
- `proximity-server` and `proximity-client` import `proximity-model` for distances and frame types. LiveKit carries their audio (ADR-0102).
- An app installs `proximity-client` from its package file, and its backend calls `proximity-server` (ADR-0106).
- In voice, each browser sends its audio to LiveKit, which passes it to the listeners that the speaker's page allows. No browser connects to another one.
- Each package has dev dependencies on `@vitest/coverage-v8` (ADR-0081) and Stryker (ADR-0082).
