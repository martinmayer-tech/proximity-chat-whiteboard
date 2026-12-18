# Design - 0000072-board-soak-test

## Feature
- Problem: no test shows a busy board over minutes.
- Adoption mode: standard-iterative (signal: `src/` holds four components and fifty-six archived runs)
- Feature ID: 0000072-board-soak-test
- Discovery: see `plan/current/discovery.md`
- Version: 0.57.0 (`sync-server` 0.30.0)

## Product Layer
- User stories: US-001 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 3 (see `plan/current/feature-brief.md`)
- Constraints: north star limit "Soak" asks for 50 to 100 clients for several minutes. One CI runner hosts the server and clients.
- Integrations: none.

## Architecture Layer
- The soak runs one sync server in the test process, against PostgreSQL from `TEST_DATABASE_URL`. Without it the suite skips.
- A child process runs the `SOAK_CLIENTS` providers, so the heap sample covers the server alone. Changed in P2: each client document keeps a struct per overwritten edit, so 60 in-process clients hid the server's share.
- Each client owns 2 notes. Every 2 seconds, with jitter, it moves one. Every fifth edit also sets short text.
- A wrapper around the PostgreSQL store counts stores and failures with times.
- Every 15 seconds the suite forces a collection and samples `heapUsed`.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. Test data only.
- Cost boundary: about 4 minutes more CI time.

## Engineering Layer
- Stack: unchanged.
- Components: `src/sync-server/soak/board-soak.test.ts`, `src/sync-server/soak/soak-clients.ts`, `src/sync-server/vitest.soak.config.ts`, `src/sync-server/package.json`, `.github/workflows/app-ci.yml`.
- Data ownership: unchanged.
- Configuration: `SOAK_CLIENTS`, `SOAK_SECONDS`.
- Dependency order: the suite, then the CI step.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/sync-server/
- docs/
- plan/
- product.yml
- .github/

## Scope
- In: the soak suite, its settings, and a CI step.
- Out: browser pages and server tuning.
- Deferred: nothing.

## Assumptions
- One CI runner holds 60 clients and the server for 3 minutes - impact if wrong: lower the default to 50

## Risks
- Heap samples vary between runs. Likelihood medium, impact low. Mitigation: a forced collection before each sample, and a floor of 32 MiB on the allowed growth.

## Dependencies
- Upstream: none.
- Downstream: none.
- Approved dependencies: none new.
- Approved tool dependencies: none new.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - board-soak | ravintio-orchestrator | Vitest against PostgreSQL |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 18 Dec 2026 @ 02:39 AM UTC
