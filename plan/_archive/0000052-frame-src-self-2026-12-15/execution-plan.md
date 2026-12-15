# Execution Plan - Frame source self

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000052-frame-src-self
**Version:** 0.40.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-frame-self.md](requirements/req-001-frame-self.md) | Frame self |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | security | With sign-in off, `frame-src` stays `'none'` | no frames without sign-in | REQ-001 AC-2 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | none | none | 0000052 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    P[page] --> I[hidden iframe]
    I --> S[sign-in origin]
    S --> R[page origin redirect]
    R --> T[new token]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | none | U1 |
| New test file | `src/canvas-web/src/test-req-001-frame-self.test.ts` | U1 to U1 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/csp.ts | bccc391 | U1 |
| src/canvas-web/src/auth.ts | bccc391 | U1 |
| docs/ | bccc391 | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 frame self | none | src/canvas-web/src/csp.ts, src/canvas-web/src/test-req-001-csp-policy.test.ts, src/canvas-web/src/test-req-001-frame-self.test.ts | 1 | One unit | none |
| U2 living docs | U1 frame self | src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 2 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Silent renewal ends on the redirect URI | a frame on another own-origin page also passes |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
