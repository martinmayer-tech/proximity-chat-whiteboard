# Design - 0000082-coverage-gate

## Feature
- Problem: CI cannot measure unit coverage, and lint cannot catch unhandled promises or unsafe `any` flows.
- Adoption mode: standard-iterative (signal: `src/` holds four components and sixty-three archived runs)
- Feature ID: 0000082-coverage-gate
- Discovery: see `plan/current/discovery.md`
- Version: 0.64.0 (minor)

## Product Layer
- User stories: US-001: As a maintainer, I want CI to measure coverage and run type-aware lint. Then a drop in tests or an unsafe promise fails the build.
- Acceptance criteria confirmed: 3. AC-001: each package's `test` script measures V8 coverage and fails below a floor. AC-002: ESLint runs `recommendedTypeChecked` with `no-explicit-any` as an error, and the workspace passes with zero warnings. AC-003: the CI unit job uploads a text coverage summary in its log.
- Constraints: ADR-0013, ADR-0080, ADR-0081.
- Integrations: none new.

## Architecture Layer
- Each `vitest.config.ts` and the `canvas-web` `vite.config.ts` set `test.coverage` with provider `v8` and `thresholds`.
- Floors sit at the measured figure, rounded down to the nearest whole percent. Later rows raise them.
- Coverage counts `src/` only. Tests, e2e, soak, and scripts stay out.
- Latency, availability, and scalability targets: unchanged.
- Security: no runtime change. The lint fixes remove unsafe `any` flows and unhandled promises.
- Cost boundary: none.

## Engineering Layer
- Stack: unchanged. Adds `@vitest/coverage-v8` 5.1.2 as a dev dependency per package.
- Components: all four packages, `eslint.config.js`, `.github/workflows/app-ci.yml`.
- Data ownership: unchanged.
- Configuration: none new.
- Deployment: unchanged.
- API versioning: unchanged.

## Component Paths
- src/
- docs/
- plan/
- eslint.config.js
- package.json
- pnpm-lock.yaml
- tsconfig.base.json
- product.yml
- .github/
- CHANGELOG.md

## Scope
- In: the coverage provider and floors, type-aware lint, fixes for the 134 lint problems, the CI log summary.
- Out: mutation testing (row 65), new tests for gaps (row 70).
- Deferred: nothing.

## Assumptions
- `@vitest/coverage-v8` 5.1.2 runs on Node 22 with Vitest 5.1.2 - impact if wrong: pin the matching version.

## Risks
- Lint fixes in server code change behaviour. Likelihood low, impact medium. Mitigation: the full suite runs after each package.
- Type-aware lint slows CI. Likelihood high, impact low.

## Dependencies
- Upstream: none.
- Downstream: rows 65 to 70 read the coverage floors.
- Approved dependencies: `@vitest/coverage-v8` 5.1.2 (dev only).
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - coverage-floor | ravintio-orchestrator | Inline: config and a dev dependency |
| REQ-002 - type-aware-lint | ravintio-orchestrator | Inline config, with lint fixes split across subagents by package |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 07:03 PM UTC
