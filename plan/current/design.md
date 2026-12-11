# Design - 0000001-shared-canvas-skeleton

## Feature
- Problem: people need one live infinite board in the browser before cursors and voice can place them.
- Adoption mode: greenfield (signal: `src/` holds only `README.md`, and no archive exists)
- Feature ID: 0000001-shared-canvas-skeleton
- Discovery: see `plan/current/discovery.md` (raw discovery findings. Do not embed them here. This document records confirmed decisions only)
- Version: 0.1.0 (greenfield baseline, minor bump)

## Product Layer
- User stories:
  - US-001: As a developer, I edit notes through one typed `board-model` API, so that all components share one schema.
  - US-002: As a person, I connect to a board by its name, so that everyone on that board shares one document.
  - US-003: As a person, I pan and zoom an unbounded board, so that I can work anywhere on it.
  - US-004: As a person, I add, edit, and move notes that others see within 500 ms, so that we work on the same board.
  - US-005: As a developer, I start the stack with one command and CI runs each suite, so that later features build on tested code.
- Acceptance criteria confirmed: 6 (see `plan/current/feature-brief.md`)
- Constraints: the north-star Limits table fixes the stack.
- Integrations: none outside the repo.

## Architecture Layer
- Latency target: a note change reaches a second browser within 500 ms at p95 on the local Compose stack.
- Availability target: deferred. A local stack has no SLO. Recorded in scope.
- Scalability target: 10 clients on one board converge in the integration test.
- Security: no auth until 0000003-oidc-sign-in. Compose binds ports to 127.0.0.1. sync-server accepts only document names that match `board:[a-z0-9-]{1,64}`. Data class: internal, no regulated data.
- Data privacy: no regulated data. Notes hold free text that people type.
- Observability: sync-server logs JSON lines for connect, disconnect, and errors. It serves `GET /healthz` for Compose.
- Cost boundary: not constrained.

## Engineering Layer
- Stack:
  - Frontend: React 19 with Vite and PixiJS 8
  - Backend: Hocuspocus 4.10 on Node.js 22
  - CRDT: Yjs 13
  - Database, ORM, IaC, cloud: none
  - Compute: Docker Compose. CI: GitHub Actions. Build target: docker
- Components:
  - `board-model`: the Yjs canvas schema and its typed functions.
  - `sync-server`: hosts each board's Yjs document over Hocuspocus.
  - `canvas-web`: renders and edits the board in the browser.
- Data ownership: `sync-server` owns each board Yjs document. `board-model` defines the `notes` root schema. `canvas-web` writes only through `board-model` functions on its replica.
- Dependency order: `board-model`, then `sync-server`, then `canvas-web`, then Compose and CI.
- Deployment: Docker Compose runs `sync-server` on 127.0.0.1:1234 and `canvas-web` static files on 127.0.0.1:5173.
- API versioning: not applicable. The Hocuspocus protocol is the only interface.

## Component Paths
- src/board-model/
- src/sync-server/
- src/canvas-web/
- docs/
- plan/
- .github/workflows/
- product.yml
- package.json
- pnpm-workspace.yaml
- pnpm-lock.yaml
- tsconfig.base.json
- docker-compose.yml
- .gitignore
- .npmrc
- .dockerignore

## Scope
- In: pnpm workspace, `board-model`, `sync-server`, `canvas-web`, pan, zoom, add, edit and move notes, connection banner, Docker Compose, app CI workflow.
- Out: sign-in, cursors, voice, agent API.
- Deferred: durable storage and the offline copy. They block board survival across a server restart until 0000002-board-persistence.

## Assumptions
- Headless Chromium renders WebGL through SwiftShader - impact if wrong: the end-to-end suite needs the PixiJS canvas fallback.
- A CI runner starts Docker Compose - impact if wrong: CI runs the servers as Node processes instead.

## Risks
- PixiJS text input: PixiJS has no text field. Likelihood high, impact medium. Mitigation: a DOM text area over the note while editing.
- Flaky sync timing in end-to-end tests. Likelihood medium, impact medium. Mitigation: wait on document state, not fixed sleeps.
- No `main` branch on the remote. Likelihood high, impact high for P4. Mitigation: the P4 PR stop if it still applies.

## Dependencies
- Upstream: none.
- Downstream: every later roadmap row.
- Approved dependencies: yjs 13, @hocuspocus/server and @hocuspocus/provider 4.10, react and react-dom 19, pixi.js 8, typescript 5.
- Approved tool dependencies: vite, @vitejs/plugin-react, vitest, @playwright/test.
- Approved runtime helpers: zod for input checks, pino for JSON logs (ADR-0004).
- Build target note: local checks use the host toolchain and CI builds the images (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - board-schema | ravintio-implement | Pure TypeScript with unit tests |
| REQ-002 - sync-server | ravintio-implement | Server with integration tests over WebSocket |
| REQ-003 - infinite-canvas | ravintio-implement | Camera maths with unit tests, render through PixiJS |
| REQ-004 - live-notes | ravintio-implement | Browser behaviour with Playwright tests |
| REQ-005 - run-and-ci | ravintio-implement | Compose and workflow files with a smoke test |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 11 Dec 2026 @ 12:07 AM UTC
