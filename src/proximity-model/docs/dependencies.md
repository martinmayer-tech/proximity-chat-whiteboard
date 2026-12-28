---
title: "Proximity model dependencies"
summary: "The dependencies of proximity-model, and which components import it."
---
# Dependencies

## Runtime

None.

## Development

- `typescript` 5.9.3.
- `vitest` and `@vitest/coverage-v8` 5.1.2.
- `@stryker-mutator/core` and `@stryker-mutator/vitest-runner` 10.2.0.

## Consumers

- `canvas-web` passes the whiteboard's distances to the rules.
