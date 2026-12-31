---
title: "ADR 0111: One version"
summary: "The service, the SDK, and the contract share one version, which follows the rules of the contract."
status: "accepted"
component: "proximity-server"
version: "1.1.1"
---
# ADR-0111 - One version

**Feature:** 0000131-one-version
**Decided by:** human and agent. The human asked for one version. The agent chose where it lives.
**Date:** 2026-12-31T07:10:05Z

## Context

The service and the SDK shared a product version, and the contract had its own (ADR-0108). The product version also grew with each change to a board, so it could not say whether an update breaks an app. The board has left this repository (ADR-0110), so that reason is gone.

## Decision

- One version covers the service, the SDK, and the contract. It goes on from the contract, as 1.1.1.
- A breaking change needs a new major version, and an addition a new minor one. Any other release needs a new patch version.
- CI still compares the contract with the base branch, and refuses a version that is too low.
- `pnpm run set-version` writes the version into every file that holds it. A test compares those files.
- The names `CONTRACT_VERSION`, `proximityContract`, and the field `contract` stay, because apps read them.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Keep two versions | No change | An app must read two numbers | The second number has lost its purpose |
| Go on from 0.91.0 | The product version never jumps | The contract would go back from 1.1.0 | The SDK compares major versions, so 0 and 1 would refuse each other |

## Consequences

**Positive:** the name of the SDK file says whether an update breaks an app.

**Negative:** the product version jumps from 0.91.0 to 1.1.1.

**Risks:** CI can't see a fix that ships without a new patch version. Whoever makes the release must set it.
