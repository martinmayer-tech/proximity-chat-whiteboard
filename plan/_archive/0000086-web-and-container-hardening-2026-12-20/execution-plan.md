# Execution Plan - Web and container hardening

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000086-web-and-container-hardening
**Version:** 0.69.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-locked-images.md](requirements/req-001-locked-images.md) | Locked images |
| [req-002-dependency-watch.md](requirements/req-002-dependency-watch.md) | Dependency watch |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | security | No app container runs as root | user id not 0 | compose job check |

## API Summary

No route change.

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    B[image build] --> U{VITE_SYNC_URL set?}
    U -->|no| X[stop]
    U -->|yes| P[pinned base images]
    P --> R[read-only, no capabilities]
    D[Dependabot] -->|weekly PRs| P
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `src/canvas-web/src/test-req-001-locked-images.test.ts` | U1 |
| New test file | `src/canvas-web/src/test-req-002-dependency-watch.test.ts` | U2 |
| Dockerfile edit | `src/canvas-web/src/test-req-003-build-settings.test.ts` reads the Dockerfile | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/Dockerfile | 9446c8e | U1 |
| src/sync-server/Dockerfile | 9446c8e | U1 |
| docker-compose.yml | 9446c8e | U1 |
| .github/workflows/app-ci.yml | 9446c8e | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 locked images | none | src/canvas-web/Dockerfile, src/sync-server/Dockerfile, docker-compose.yml, .github/workflows/app-ci.yml | 1 | U2 also edits app-ci.yml | app-ci.yml |
| U2 dependency watch | U1 locked images | .github/ | 2 | It edits app-ci.yml after U1 | app-ci.yml |
| U3 living docs | U2 dependency watch | docs/, src/*/docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | `sync-server` writes nothing to disk at run time | the read-only container fails its health check |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
