# Execution Plan - Coverage gate

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000082-coverage-gate
**Version:** 0.64.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-coverage-floor.md](requirements/req-001-coverage-floor.md) | Coverage floor |
| [req-002-type-aware-lint.md](requirements/req-002-type-aware-lint.md) | Type-aware lint |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | maintainability | Lint passes with zero warnings | 0 problems | `pnpm run lint` exit code |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | none | none | 0000082 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    T[pnpm test] --> V[Vitest with V8 coverage]
    V -->|below floor| F[exit non-zero]
    L[pnpm lint] --> E[ESLint with project service]
    E --> TS[tsconfig per package]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `src/sync-server/test/test-req-001-coverage-gate.test.ts` | U1 |
| Lint fixes in test files | 77 test files across the four packages | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| eslint.config.js | ecc6e11 | U2 |
| package.json | ecc6e11 | U1 |
| .github/workflows/app-ci.yml | 65e3be1 | U1 |
| src/sync-server/vitest.config.ts | 78477fa | U1 |
| src/board-model/vitest.config.ts | 78477fa | U1 |
| src/agent-mcp/vitest.config.ts | 247bf9a | U1 |
| src/canvas-web/vite.config.ts | 42b9fee | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 coverage floor | none | src/*/vitest.config.ts, src/canvas-web/vite.config.ts, src/*/package.json, pnpm-lock.yaml, .github/ | 1 | U2 needs the stable lockfile from U1 | pnpm-lock.yaml |
| U2 type-aware lint | U1 coverage floor | eslint.config.js, src/ | 2 | The lockfile and suite must be stable first | none |
| U3 living docs | U2 type-aware lint | docs/, src/*/docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | `@vitest/coverage-v8` 5.1.2 matches Vitest 5.1.2 | pin the matching version |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
