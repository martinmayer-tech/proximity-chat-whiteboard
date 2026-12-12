# Design - 0000029-bundle-split

## Feature
- Problem: the `canvas-web` build ships one 752 kB entry chunk (backlog 0000012).
- Adoption mode: standard-iterative (signal: `src/` holds three components and fourteen archived runs)
- Feature ID: 0000029-bundle-split
- Discovery: see `plan/current/discovery.md`
- Version: 0.15.0 (build output change in `canvas-web`, minor bump)

## Product Layer
- User stories: US-001 and US-002 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 3 (see `plan/current/feature-brief.md`)
- Constraints: ADR-0017 allows scripts from `'self'` only. ADR-0018 keeps test hooks out of production builds.
- Integrations: none new.

## Architecture Layer
- Chunk groups: `build.rolldownOptions.output.codeSplitting.groups` in `vite.config.ts` (ADR-0021).
- `react` group: `react`, `react-dom`, and `scheduler`.
- `sync` group: `yjs`, `y-indexeddb`, `y-protocols`, `lib0`, and `@hocuspocus/*`.
- `auth` group: `oidc-client-ts`.
- PixiJS: no group. Rolldown keeps its renderer chunks on demand and shares its core across chunks.
- Limit: 500 kB per JavaScript chunk before compression, the Vite warning limit.
- Bundle rules: a pure function `chunkReport(files)` in `bundle-report.ts` names each chunk over the limit. The bundle test feeds it a real build.
- Performance target: no chunk over 500 kB. The entry chunk falls from 752 kB to about 210 kB.
- Security: unchanged. Every chunk loads from `'self'`. Data class: internal.
- Observability: the bundle test prints each chunk size.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged. No new dependencies.
- Components: `canvas-web` only: `vite.config.ts` and `bundle-report.ts`.
- Data ownership: unchanged.
- Configuration: none new.
- Dependency order: the chunk rules, then the preload check, then the browser check, then docs.
- Deployment: unchanged. nginx serves the extra files from `/assets`.
- API versioning: none.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: library chunk groups, the chunk size test, the preload test, and a browser test of the split page.
- Out: loading the sign-in library on demand, and service worker caching.
- Deferred: nothing.

## Assumptions
- Rolldown keeps the group names in the chunk file names - impact if wrong: the test matches on module content instead.

## Risks
- A group splits a module that PixiJS needs before its renderers load. Likelihood low, impact high. Mitigation: the browser test draws a note on the built page.
- A Vite upgrade renames the `codeSplitting` option. Likelihood medium, impact low. Mitigation: the bundle test fails without the named chunks.

## Dependencies
- Upstream: 0000026 production build hardening.
- Downstream: none.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - chunk-groups | ravintio-orchestrator (light run) | Build output checked with Vitest |
| REQ-002 - renderers-on-demand | ravintio-orchestrator (light run) | Built page HTML checked with Vitest |
| REQ-003 - split-page-board | ravintio-orchestrator (light run) | Built page under Playwright |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 02:35 AM UTC
