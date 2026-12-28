# Execution Plan - Repository safeguards

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000097-repo-safeguards
**Version:** 0.80.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-ci-safeguards.md](requirements/req-001-ci-safeguards.md) | CI safeguards |
| [req-002-protected-main.md](requirements/req-002-protected-main.md) | Protected main |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| none | - | - | - | - |

## API Summary

No route changes.

## Data Model Summary

No table changes.

## Component Interactions

```mermaid
flowchart LR
    P[Pull request] --> A[audit]
    P --> G[secrets]
    P --> T[Other checks]
    A --> R{Ruleset on main}
    G --> R
    T --> R
    R --> M[Squash merge]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Workflow jobs | `src/canvas-web/src/test-req-002-dependency-watch.test.ts` | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| .github/workflows/app-ci.yml | 296fe62 | U1 |
| .github/workflows/ravintio.yml | 296fe62 | U2 |
| package.json | 296fe62 | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 CI safeguards | none | .github/workflows/, .github/gitleaks.toml, package.json, pnpm-lock.yaml, src/canvas-web/src/ | 1 | U2 lists the jobs of U1 | none |
| U2 protected main | U1 CI safeguards | .github/rulesets/, src/canvas-web/src/ | 2 | It needs the final job names | none |
| U3 docs | U2 protected main | docs/, src/canvas-web/component.yml, product.yml | 3 | It documents what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The jobs keep their names | a test fails when the ruleset names a job that no longer exists |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
