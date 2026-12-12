# Execution Plan - ESLint in CI

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000022-workspace-eslint
**Version:** 0.8.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-lint-command.md](requirements/req-001-lint-command.md) | One root `lint` command over every component |
| [req-002-lint-ci-step.md](requirements/req-002-lint-ci-step.md) | CI runs the lint command on each pull request |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | `pnpm run lint` over the workspace | Under 60 s | Lint step time in the CI run |
| NFR-002 | Maintainability | Warnings the lint step allows | 0 | `--max-warnings 0` in the root script |

## API Summary

No API change. No OpenAPI spec applies.

## Data Model Summary

No data change.

## Component Interactions

```mermaid
flowchart LR
    C[eslint.config.js] --> L[pnpm run lint]
    L --> S[src/board-model, src/sync-server, src/canvas-web]
    CI[app-ci.yml unit job] --> L
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change | none found. Lint fixes keep behaviour, and the full suite runs after them | U2 |
| New test file | none. The checks are commands logged in the build log | U1, U3 |
| Workflow job or step edit | `.github/workflows/app-ci.yml` `unit` job gains one step | U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| eslint.config.js | new | U1 |
| package.json, pnpm-lock.yaml | 0b51c0f | U1 |
| src/ (lint fixes) | 0b51c0f | U2 |
| .github/workflows/app-ci.yml | 0b51c0f | U3 |
| docs/ | 98fdeed | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 lint command | none | eslint.config.js, package.json, pnpm-lock.yaml | 1 | Every other unit needs the config | none |
| U2 lint fixes | U1 lint command | src/ | 2 | It needs the findings | none |
| U3 CI step | U1 lint command | .github/workflows/app-ci.yml | 2 | It needs the script | none |
| U4 living docs | U3 CI step | docs/, product.yml, src/*/component.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The shipped code has few findings under the recommended sets | The fix list grows |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
