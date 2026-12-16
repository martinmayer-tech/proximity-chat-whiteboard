# Design - 0000068-cross-browser-suites

## Feature
- Problem: no browser test runs outside Chromium.
- Adoption mode: standard-iterative (signal: `src/` holds four components and fifty-three archived runs)
- Feature ID: 0000068-cross-browser-suites
- Discovery: see `plan/current/discovery.md`
- Version: 0.54.0 (`canvas-web` 0.35.0)

## Product Layer
- User stories: US-001 to US-001 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 1 (see `plan/current/feature-brief.md`)
- Constraints: This container holds Chromium only, so CI runs the other engines.
- Integrations: none.

## Architecture Layer
- Tests: `PW_CROSS=1` adds Firefox and WebKit projects with fake media (ADR-0066).
- CI: a `cross-browser` job runs them with Keycloak.
- Latency, availability, and scalability targets: unchanged.
- Security: data class internal. No change to data or network rules.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: unchanged.
- Components: `src/canvas-web/playwright.config.ts`, `src/canvas-web/playwright.auth.config.ts`, `.github/workflows/app-ci.yml`.
- Data ownership: unchanged.
- Configuration: none.
- Dependency order: the projects, then the CI job.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: Firefox and WebKit projects and a CI job.
- Out: mobile browsers.
- Deferred: nothing.

## Assumptions
- Firefox and WebKit grant a fake microphone in headless runs - impact if wrong: the voice tests would need other set-up

## Risks
- An engine fails in CI only, with no local run. Likelihood medium, impact medium. Mitigation: CI logs and reports show each failure.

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
| REQ-001 - cross-browser-projects | ravintio-orchestrator | Config check plus CI runs |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 16 Dec 2026 @ 09:29 PM UTC
