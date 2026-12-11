# Execution Plan - Sign-in

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000003-oidc-sign-in
**Version:** 0.3.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-checked-connections.md](requirements/req-001-checked-connections.md) | Token checks in `sync-server` with jose, failing closed |
| [req-002-browser-sign-in.md](requirements/req-002-browser-sign-in.md) | Sign-in, sign-out, and the user's name in `canvas-web` |
| [req-003-stack-keycloak.md](requirements/req-003-stack-keycloak.md) | The realm file and Keycloak in Compose and CI |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Token check at connect, keys cached | Under 50 ms | Vitest integration timing |
| NFR-002 | Security | Refused token reaches the document | Never | Integration test REQ-001 AC-2 |
| NFR-003 | Security | Password or client secret in the repo | None | Realm test REQ-003 AC-2 and review in P3 |

## API Summary

No HTTP API change. The Hocuspocus auth message now carries an access token. No OpenAPI spec applies.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /healthz | Returns `ok` | sync-server |

## Data Model Summary

No table change. The full schema stays in `src/sync-server/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| Connection user | sync-server, in memory | userId, name | one per connection |
| OIDC session | canvas-web, session storage | access token, profile | none |

## Component Interactions

```mermaid
flowchart LR
    W[canvas-web] -->|code flow with PKCE| K[Keycloak realm whiteboard]
    W -->|WebSocket with access token| S[sync-server]
    S -->|JWKS fetch| K
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Public interface change | `createSyncServer` gains a required `auth` option. test-req-002-sync-server.test.ts, test-req-002-origin.test.ts, and test-req-001-durable-boards.test.ts pass `{ disabled: true }` | U1 |
| Output change | `src/main.ts` fails closed. test-req-002-error-log.test.ts and test-req-001-durable-boards.test.ts AC-3 spawn it and set `AUTH_DISABLED=true` | U1 |
| Public interface change | `src/canvas-web/playwright.config.ts` starts sync-server, which now needs `AUTH_DISABLED=true` | U2 |
| New test file | none found. `vitest.config.ts` globs pick up new tests. `playwright.auth.config.ts` is new and the root script `e2e:auth` runs it | U1, U2 |
| Workflow job or step edit | `.github/workflows/app-ci.yml` jobs e2e and compose | U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/server.ts, src/sync-server/src/main.ts | 5e093c4 | U1 |
| src/sync-server/src/auth.ts | new | U1 |
| src/canvas-web/src/App.tsx, src/canvas-web/playwright.config.ts | 78477fa | U2 |
| src/canvas-web/src/sync.ts | 5e093c4 | U2 |
| src/canvas-web/src/auth.ts, src/canvas-web/playwright.auth.config.ts, src/canvas-web/e2e-auth/ | new | U2 |
| package.json | 78477fa | U2 |
| docker-compose.yml, .github/workflows/app-ci.yml | 5e093c4 | U3 |
| deploy/keycloak/whiteboard-realm.json | new | U2 |
| pnpm-lock.yaml | 5e093c4 | U1, U2 |
| src/*/docs/, src/*/component.yml, docs/ | 5e093c4 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 checked connections | none | src/sync-server/src/, src/sync-server/test/, src/sync-server/package.json | 1 | The browser flow needs the server check | pnpm-lock.yaml |
| U2 browser sign-in | U1 checked connections | src/canvas-web/, deploy/keycloak/, package.json | 2 | It needs the realm file and the server check together | pnpm-lock.yaml, port:8080, port:1235, port:5174 |
| U3 stack keycloak | U2 browser sign-in | docker-compose.yml, .github/workflows/app-ci.yml, src/sync-server/test/test-req-003-stack-keycloak.test.ts | 3 | It runs the sign-in test that U2 writes | none |
| U4 living docs | U3 stack keycloak | src/*/docs/, src/*/component.yml, docs/, product.yml | 4 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Keycloak 26.4.7 runs from its release archive on Java 21 in the session | The sign-in e2e test runs only in CI |
| A-002 | A GitHub-hosted runner starts Keycloak with `docker run` | CI downloads the release archive instead |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
