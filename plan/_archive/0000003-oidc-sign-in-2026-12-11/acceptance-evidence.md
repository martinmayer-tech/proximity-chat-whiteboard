---
title: "Acceptance Evidence - 0000003-oidc-sign-in"
summary: "Checks, security findings, execution evidence, and the docs edit result for the PR."
---
# Acceptance evidence - 0000003-oidc-sign-in

**Decision:** accepted by the agent. The agent verified every runnable criterion. One CI criterion is not-verifiable in this session and runs on the PR. No critical or high security finding is open.

## Checks

| Check | Result |
|-------|--------|
| Library audit | Pass. `jose` is the preferred JWT library. No avoided library is installed |
| Requirement coverage | Pass. REQ-001 to REQ-003 each have tests named by requirement id. Every criterion maps to a test or a verification row |
| Lint | Not configured. Backlog entry 0000014 still tracks it |
| Typecheck | Pass, 3 packages |
| Tests, clean clone | Pass. 58 unit and integration tests, with PostgreSQL. 6 end-to-end tests, and 2 sign-in tests against Keycloak. 66 in all, no skips |
| Baseline | No baseline failures existed, and none appeared |
| Build | Pass. The bundle warning stays on backlog entry 0000012 |
| Archetype gates | Pass. No gates installed |
| Self-correct cycles in P3 | 0 |

## Coverage

| Requirement | Tests |
|-------------|-------|
| REQ-001 | `src/sync-server/test/test-req-001-checked-connections.test.ts`, 4 tests: AC-1 to AC-3 and the 50 ms check |
| REQ-002 | `src/canvas-web/e2e-auth/test-req-002-browser-sign-in.spec.ts`, 2 tests: AC-1 and AC-2 |
| REQ-003 | `src/sync-server/test/test-req-003-stack-keycloak.test.ts`, 3 tests for AC-1 and AC-2. The e2e job in `.github/workflows/app-ci.yml` covers AC-3 |

## Security

- No critical or high finding.
- Open, medium: the access token sits in session storage with no CSP (S-203). Backlog entry 0000015 tracks the CSP.
- Accepted: Keycloak `start-dev` over HTTP on 127.0.0.1 (S-204), open registration with no board permissions (S-205), and sockets that outlive tokens (S-206).
- Mitigated: RS256-only checks (S-201), token shape limits (S-202), explicit `AUTH_DISABLED` (S-207), no credentials in the repo (S-208), and logs with `userId` only (S-209).
- `pnpm audit` found no known vulnerabilities.

## Execution evidence

- In Chromium, a signed-out page showed **Sign in** and no canvas. Sign-in at Keycloak returned to `#verify-board` with the user's name and a live connection.
- A reload kept the session. **Sign out** returned the page to **Sign in**.
- The `sync-server` log held the user's `sub` as `userId` on connect, and no name.
- A client with no token and a client with a malformed token each got `unauthorised`.
- With no issuer and no `AUTH_DISABLED`, the server exited 1 with a level 50 line.
- `docker compose config` showed Keycloak 26.4 on 127.0.0.1:8080 with the realm import. Without `KEYCLOAK_ADMIN_PASSWORD`, it exited 1.
- Not-verifiable: REQ-003 AC-3, because the session cannot run GitHub Actions. The PR CI run covers it.

## Search evidence

- No report named a missing program. Java 21 exists, and the Keycloak release archive came from github.com. `docker` exists as a client without a daemon socket, as ADR-0004 records.

## Docs edit pass

- Changed docs: 7 files under `docs/`.
- One cycle by a fresh-context reviewer. It made 1 change, in `docs/adr/0007-oidc-sign-in-with-keycloak.md`.
- Final `prose-check.mjs check` exit code: 0.
