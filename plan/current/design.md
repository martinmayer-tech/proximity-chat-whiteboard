# Design - 0000090-mutation-testing

## Feature
- Problem: coverage shows which lines run, but not whether the tests would catch a fault in them.
- Adoption mode: standard-iterative (signal: `src/` holds four components and sixty-four archived runs)
- Feature ID: 0000090-mutation-testing
- Discovery: see `plan/current/discovery.md`
- Version: 0.65.0 (minor)

## Product Layer
- User stories: US-001: As a maintainer, I want CI to mutate the code and run the unit tests. Then a test suite that misses faults fails the build.
- Acceptance criteria confirmed: 3. AC-001: each package has a Stryker config and a `mutation` script with a break threshold. AC-002: a CI job runs each package's mutation script. AC-003: surviving mutants in `board-model` get tests, and its score rises above the first measure.
- Constraints: ADR-0080, ADR-0081, ADR-0082.
- Integrations: none new.

## Architecture Layer
- Stryker runs the Vitest runner with per-test coverage, so each mutant runs only the tests that reach it.
- Each package mutates its own `src/`. Entry points and files that only e2e tests reach stay out: `main.ts`, `App.tsx`, `TokenPanel.tsx`, `main.tsx`, `board-view.ts`, and test fakes.
- The break threshold for each package sits at its measured score, rounded down. Later rows raise it.
- The CI job runs on each pull request, one matrix leg per package, with a time limit.
- Latency, availability, and scalability targets: unchanged.
- Security: no runtime change. Dev tools only.
- Cost boundary: CI minutes. Each leg has a 30-minute limit.

## Engineering Layer
- Stack: adds `@stryker-mutator/core` and `@stryker-mutator/vitest-runner` 10.2.0 as root dev dependencies.
- Components: all four packages, `.github/workflows/app-ci.yml`.
- Data ownership: unchanged.
- Configuration: none new.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/
- docs/
- plan/
- package.json
- eslint.config.js
- pnpm-lock.yaml
- .gitignore
- product.yml
- .github/
- CHANGELOG.md

## Scope
- In: Stryker configs, scripts, the CI job, break thresholds, and tests that kill `board-model` survivors.
- Out: survivors in other packages, which rows 66 to 70 address.
- Deferred: nothing.

## Assumptions
- Stryker 10.2.0 works with Vitest 5.1.2 - impact if wrong: pin the last runner that works, or move the job to a schedule.

## Risks
- `sync-server` mutation takes too long for each pull request. Likelihood medium, impact medium. Mitigation: per-test coverage, and the leg can move to a nightly schedule.
- Equivalent mutants hold the score below 100%. Likelihood high, impact low.

## Dependencies
- Upstream: row 64 coverage gate.
- Downstream: rows 66 to 70 keep the scores at or above the floors.
- Approved dependencies: `@stryker-mutator/core` 10.2.0 and `@stryker-mutator/vitest-runner` 10.2.0 (dev only).
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - mutation-gate | ravintio-orchestrator | Inline: configs, scripts, and a CI job |
| REQ-002 - board-model-survivors | ravintio-orchestrator | Tests per survivor, split across subagents by file |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 07:38 PM UTC
