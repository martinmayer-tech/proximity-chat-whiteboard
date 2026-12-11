---
title: "ADR 0004: Host toolchain checks where no Docker daemon runs"
summary: "The design sets Build target docker. The build session has no Docker daemon, so local checks use Node.js 22 and CI builds the images."
status: "accepted"
component: "-"
version: "0.1.0"
---
# ADR-0004 - Host toolchain checks where no Docker daemon runs

**Feature:** 0000001-shared-canvas-skeleton
**Decided by:** agent
**Date:** 2026-12-11T00:11:47Z

## Context

The design declares `Build target: docker`. The pack then runs every check through `docker build` and `docker run`. The cloud build session has the Docker client but no daemon socket. Docker checks cannot run there.

## Decision

- Local P2 and P3 checks run on the host Node.js 22 and pnpm toolchain.
- The `app-ci` workflow runs `docker compose build` and a Compose smoke test, so CI checks the images.
- `sync-server` logs through `pino`, which the TypeScript library standards prefer for JSON logs. `pino` joins the approved dependencies.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Stop until a daemon exists | Follows the build target rule | Blocks the roadmap on the session host | Not an exception stop. CI covers the images |
| Change the build target to local | No deviation | Compose is the declared run path | The north star fixes Docker Compose |

## Affected Components

| Component | Impact |
|-----------|--------|
| all | Local checks use the host toolchain. CI checks the images |

## Consequences

**Positive:**
- TDD cycles run in seconds.

**Negative:**
- A Dockerfile fault shows only in CI.

**Risks:**
- Host and image Node.js versions differ. Both use Node.js 22.
