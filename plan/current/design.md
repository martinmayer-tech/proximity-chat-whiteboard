# Design - 0000022-workspace-eslint

## Feature
- Problem: the workspace has no lint step, so CI checks only types and tests.
- Adoption mode: standard-iterative (signal: `src/` holds three components and seven archived runs)
- Feature ID: 0000022-workspace-eslint
- Discovery: see `plan/current/discovery.md`
- Version: 0.8.0 (new capability in the workspace tooling, minor bump)

## Product Layer
- User stories: US-001 and US-002 in `plan/current/feature-brief.md`.
- Acceptance criteria confirmed: 3 (see `plan/current/feature-brief.md`)
- Constraints: the Limits table fixes TypeScript in a pnpm workspace and GitHub Actions for CI.
- Integrations: GitHub Actions.

## Architecture Layer
- Config: one flat `eslint.config.js` at the root. It applies `@eslint/js` recommended and `typescript-eslint` recommended to all `.ts` and `.tsx` files.
- React: `eslint-plugin-react-hooks` recommended rules apply to `src/canvas-web/src/**/*.tsx` and `*.ts`.
- Globals: browser globals for `canvas-web` sources and Playwright tests, Node globals elsewhere.
- Ignores: `node_modules`, `dist`, `test-results`, `playwright-report*`, `plan/`, `ravintio-north-star/`, and `.claude/`.
- Script: root `lint` runs `eslint . --max-warnings 0`.
- CI: the `unit` job runs `pnpm run lint` after install and before type checks.
- Lint target: `pnpm run lint` under 60 s on a CI runner.
- Security: tooling only. No runtime code path changes. Data class: none.
- Observability: none new.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: ESLint 10.17.0, `@eslint/js` 10.0.1, `typescript-eslint` 8.75.0, `eslint-plugin-react-hooks` 7.1.1, `globals` 17.15.0, all as exact root dev dependencies.
- Components: no runtime change. A finding in shipped code gets a minimal fix, or a scoped disable comment with its reason.
- Data ownership: none.
- Configuration: none new.
- Dependency order: config, then fixes, then the CI step.
- Deployment: unchanged. The Dockerfiles do not install root dev dependencies.
- API versioning: none.

## Component Paths
- eslint.config.js
- package.json
- pnpm-lock.yaml
- .github/
- src/board-model/
- src/sync-server/
- src/canvas-web/
- docs/
- plan/
- product.yml

## Scope
- In: the config, the root script, the CI step, and fixes for findings.
- Out: type-aware rules and formatting rules.
- Deferred: nothing.

## Assumptions
- The shipped code has few findings under the recommended sets - impact if wrong: the fix list grows, and P2 records each fix.

## Risks
- A lint fix changes runtime behaviour. Likelihood low, impact medium. Mitigation: the full suite runs after the fixes.
- A React hooks rule flags a pattern the board view needs. Likelihood medium, impact low. Mitigation: a scoped disable comment with its reason.

## Dependencies
- Upstream: none.
- Downstream: every later roadmap row lands linted.
- Approved dependencies: none new at runtime.
- Approved tool dependencies: `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `globals`.
- Build target note: unchanged (ADR-0004).

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - lint-command | ravintio-orchestrator (light run) | Root config and script with a command check |
| REQ-002 - lint-ci-step | ravintio-orchestrator (light run) | CI workflow change with a file check |

## Repo Instructions: None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 12 Dec 2026 @ 12:31 AM UTC
