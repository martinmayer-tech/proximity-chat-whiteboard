# Execution Plan - Mutation testing

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000090-mutation-testing
**Version:** 0.65.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-mutation-gate.md](requirements/req-001-mutation-gate.md) | Mutation gate |
| [req-002-board-model-survivors.md](requirements/req-002-board-model-survivors.md) | Board model survivors |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | operational | Each CI leg ends within its limit | 30 minutes | job `timeout-minutes` |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | none | none | 0000090 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    S[Stryker] -->|one fault per mutant| C[package src]
    S --> V[Vitest runner, per-test coverage]
    V -->|test fails| K[killed]
    V -->|tests pass| R[survivor]
    S -->|score below break| F[exit non-zero]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `src/sync-server/test/test-req-001-mutation-gate.test.ts` | U1 |
| New tests for survivors | `src/board-model/test/test-req-002-*-survivors.test.ts` | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| package.json | ecc6e11 | U1 |
| .github/workflows/app-ci.yml | 65e3be1 | U1 |
| .gitignore | c390155 | U1 |
| src/*/stryker.config.json | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 mutation gate | none | package.json, pnpm-lock.yaml, .gitignore, .github/, src/*/stryker.config.json, src/*/package.json | 1 | U2 needs the first score from U1 | pnpm-lock.yaml |
| U2 board model survivors | U1 mutation gate | src/board-model/test/, src/board-model/stryker.config.json | 2 | It needs the survivor list from U1 | none |
| U3 living docs | U2 board model survivors | docs/, src/*/docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Stryker 10.2.0 runs Vitest 5.1.2 | pin another runner or schedule the job |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
