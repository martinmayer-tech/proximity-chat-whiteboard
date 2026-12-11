# Execution Plan - Shared infinite canvas

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000001-shared-canvas-skeleton
**Version:** 0.1.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-board-schema.md](requirements/req-001-board-schema.md) | The `notes` Yjs root and typed note functions |
| [req-002-sync-server.md](requirements/req-002-sync-server.md) | Hocuspocus server with name checks and health |
| [req-003-infinite-canvas.md](requirements/req-003-infinite-canvas.md) | Pan and zoom on a PixiJS canvas |
| [req-004-live-notes.md](requirements/req-004-live-notes.md) | Add, edit, and move notes across browsers |
| [req-005-run-and-ci.md](requirements/req-005-run-and-ci.md) | Docker Compose and the app CI workflow |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Note change reaches a second browser | p95 under 500 ms | Playwright, 20 edits across two pages |
| NFR-002 | Scalability | Clients on one board converge | 10 clients | Vitest integration test |
| NFR-003 | Security | Exposure of the unauthenticated stack | Ports bound to 127.0.0.1 only | Compose file review in P3 |
| NFR-004 | Security | Document name input | Only `^board:[a-z0-9-]{1,64}$` accepted | Integration test REQ-002 AC-3 |

## API Summary

No HTTP API beyond `GET /healthz`. The Hocuspocus WebSocket protocol carries sync. No OpenAPI spec applies.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /healthz | Returns `ok` | sync-server |

## Data Model Summary

The full schema is in `src/sync-server/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Note | sync-server | id, x, y, w, h, text, colour | none |

## Component Interactions

```mermaid
flowchart LR
    W[canvas-web] -->|imports| M[board-model]
    S[sync-server] -->|imports| M
    W -->|Hocuspocus WebSocket| S
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | none found. Each package's `vitest.config.ts` includes `src/**/*.test.ts` and `test/**/*.test.ts`. Playwright reads `src/canvas-web/playwright.config.ts` | U2, U3, U4, U5 |
| Workflow job or step edit | none found. `app-ci.yml` is new and `ravintio.yml` is unchanged | U5 |

## Branch-point reads

The remote has no `main`. Every file below is new on the session branch.

| File | Commit read | Unit |
|------|-------------|------|
| package.json, pnpm-workspace.yaml, tsconfig.base.json, pnpm-lock.yaml | new | U1 |
| .gitignore | 325f456 local | U1 |
| src/board-model/ | new | U2 |
| src/sync-server/ | new | U3 |
| src/canvas-web/ | new | U4 |
| docker-compose.yml, src/*/Dockerfile, .github/workflows/app-ci.yml, src/canvas-web/e2e/ | new | U5 |
| docs/about.md, docs/architecture-overview.md | new | U6 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 workspace | none | package.json, pnpm-workspace.yaml, tsconfig.base.json, .gitignore, pnpm-lock.yaml, src/*/package.json, src/*/tsconfig.json | 1 | Every package depends on the workspace and the lock file | pnpm-lock.yaml |
| U2 board-model | U1 workspace | src/board-model/src/ | 2 | sync-server and canvas-web import it | none |
| U3 sync-server | U2 board-model | src/sync-server/src/, src/sync-server/test/ | 3 | none | none |
| U4 canvas-web | U2 board-model | src/canvas-web/src/, src/canvas-web/index.html | 3 | none | none |
| U5 run-and-ci | U3 sync-server, U4 canvas-web | docker-compose.yml, src/*/Dockerfile, src/*/Dockerfile.dockerignore, .github/workflows/app-ci.yml, src/canvas-web/e2e/ | 4 | It runs the whole stack | port:1234, port:5173 |
| U6 living docs | U5 run-and-ci | docs/about.md, docs/architecture-overview.md, docs/manifest/ | 5 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Headless Chromium renders WebGL through SwiftShader | End-to-end tests need the PixiJS canvas fallback |
| A-002 | CI runs the servers as Node processes for Playwright | The e2e job needs Compose in CI |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
