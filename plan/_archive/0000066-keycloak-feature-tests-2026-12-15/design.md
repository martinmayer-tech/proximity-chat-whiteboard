# Design - 0000066-keycloak-feature-tests

## Feature
- Problem: four signed-in features have no test against a real Keycloak.
- Adoption mode: standard-iterative (signal: `src/` holds four components and fifty-one archived runs)
- Feature ID: 0000066-keycloak-feature-tests
- Discovery: see `plan/current/discovery.md`
- Version: 0.52.0 (`canvas-web` 0.33.0)

## Product Layer
- User stories: US-001 to US-003 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 3 (see `plan/current/feature-brief.md`)
- Constraints: Keycloak's brute-force guard can refuse one account that signs in from two workers at once.
- Integrations: none.

## Architecture Layer
- Tests: the `e2e:auth` suite gains four users and three test files (ADR-0062).
- Config: the suite's sync server gets a random agent token secret.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. Global setup makes random passwords and secrets per run. None lives in the repo.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/canvas-web/e2e-auth/global-setup.ts`, `src/canvas-web/playwright.auth.config.ts`, `src/canvas-web/e2e-auth/sign-in.ts`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the setup, then the token, offline copy, and voice tests.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: three Keycloak test files.
- Out: other browsers.
- Deferred: nothing.

## Assumptions
- Keycloak signs a second tab in through its session cookie - impact if wrong: the own-tab test would need a second sign-in

## Risks
- Parallel sign-ins trip the brute-force guard. Likelihood medium, impact low. Mitigation: Each test has its own users.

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
| REQ-001 - token-panel-keycloak | ravintio-orchestrator | Playwright against Keycloak |
| REQ-002 - offline-copy-keycloak | ravintio-orchestrator | Playwright against Keycloak |
| REQ-003 - signed-in-voice | ravintio-orchestrator | Playwright against Keycloak |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 15 Dec 2026 @ 10:41 PM UTC
