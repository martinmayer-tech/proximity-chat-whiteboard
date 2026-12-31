# Component registry

| Component | Type | Status | Purpose doc |
|-----------|------|--------|-------------|
| `proximity-model` | component-pack | active, holds the distance rules of voice for any app's own distances, and the frame types of the service | [purpose](../src/proximity-model/docs/purpose.md) |
| `proximity-server` | microservice | active, gives any app live spaces with positions, voice tokens, and messages behind Keycloak and tickets | [purpose](../src/proximity-server/docs/purpose.md) |
| `proximity-client` | component-pack | active, the browser SDK of the service, with a sample page | [purpose](../src/proximity-client/docs/purpose.md) |

Each of the three components passes the root lint check, `pnpm run lint` (ADR-0013).
