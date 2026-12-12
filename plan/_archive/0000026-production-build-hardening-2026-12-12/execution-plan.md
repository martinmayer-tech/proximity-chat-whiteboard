# Execution Plan - Production build hardening

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000026-production-build-hardening
**Version:** 0.12.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-csp-policy.md](requirements/req-001-csp-policy.md) | The policy built from the sync URL and the authority |
| [req-002-csp-board.md](requirements/req-002-csp-board.md) | The built page draws and syncs the board under the policy |
| [req-003-no-test-hooks.md](requirements/req-003-no-test-hooks.md) | Production builds hold no test hooks |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Security | Policy violations on the built page | 0 while it draws and syncs a note | Playwright, REQ-002 |
| NFR-002 | Security | Unsafe sources in the policy | No `'unsafe-` keyword | Vitest, REQ-001 |

## API Summary

No HTTP API change. No OpenAPI spec applies. The page gains a policy meta tag, and nginx gains one response header.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `/` | Sends `Content-Security-Policy: frame-ancestors 'none'` | canvas-web |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    E[VITE_SYNC_URL and VITE_OIDC_AUTHORITY] --> P[contentSecurityPolicy]
    P --> V[Vite build plugin]
    V --> H[index.html meta tag]
    H --> B[Browser enforces the policy]
    N[nginx frame-ancestors header] --> B
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change | Every e2e spec waits on the new `vite preview` server at start, which adds a build | U2 |
| Output change | Dev server specs that read `window.__board` or `window.__voice` keep working, because the dev server sets `DEV` | U3 |
| New test file | `src/canvas-web/src/test-req-001-csp-policy.test.ts`, `test-req-002-frame-rule.test.ts`, and `test-req-003-bundle-hooks.test.ts`. The vitest glob picks them up | U1, U2, U3 |
| New test file | `src/canvas-web/e2e/test-req-002-csp-board.spec.ts` and `test-req-003-no-test-hooks.spec.ts`. The Playwright test folder picks them up | U2, U3 |
| Workflow job or step edit | The compose smoke step in `.github/workflows/app-ci.yml` checks the header and the tag | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/vite.config.ts, src/canvas-web/src/main.tsx | 06ed051 | U1, U2 |
| src/canvas-web/nginx.conf, src/canvas-web/playwright.config.ts, .github/workflows/app-ci.yml | 06ed051 | U2 |
| src/canvas-web/src/App.tsx | 06ed051 | U3 |
| src/canvas-web/docs/, docs/ | 06ed051 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 policy | none | src/canvas-web/src/csp.ts, src/canvas-web/src/test-req-001-csp-policy.test.ts | 1 | The plugin needs the policy | none |
| U2 built page | U1 policy | src/canvas-web/vite.config.ts, src/canvas-web/src/main.tsx, src/canvas-web/nginx.conf, src/canvas-web/playwright.config.ts, .github/workflows/app-ci.yml, src/canvas-web/src/test-req-002-frame-rule.test.ts, src/canvas-web/e2e/test-req-002-csp-board.spec.ts | 2 | It builds the page under the policy | none |
| U3 hook gate | U2 built page | src/canvas-web/src/App.tsx, src/canvas-web/src/test-req-003-bundle-hooks.test.ts, src/canvas-web/e2e/test-req-003-no-test-hooks.spec.ts | 3 | Its e2e test needs the preview server | none |
| U4 living docs | U3 hook gate | src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 4 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | `oidc-client-ts` renews with a refresh token | Renewal needs a frame, which `frame-src` already allows |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
