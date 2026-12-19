# Execution Plan - Long soak

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000076-long-soak
**Version:** 0.61.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-long-soak-job.md](requirements/req-001-long-soak-job.md) | Long soak job |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | performance | The job ends in time | 20 minutes | `timeout-minutes` |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | none | none | 0000076 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    J[long-soak job] --> S[sync-server soak]
    S --> P[(PostgreSQL)]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `src/sync-server/test/test-req-001-long-soak-job.test.ts` | U1 |
| Workflow job or step edit | `.github/workflows/app-ci.yml` new job | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| .github/workflows/app-ci.yml | 52fa4e3 | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 long soak job | none | .github/workflows/app-ci.yml, src/sync-server/test/ | 1 | One unit | none |
| U2 living docs | U1 long soak job | src/sync-server/docs/, src/sync-server/component.yml, docs/, product.yml | 2 | It describes what the unit built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | A GitHub runner holds 100 clients for 10 minutes within the heap bound | the bound needs review |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
