---
title: "Verification Report - 0000003-oidc-sign-in"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000003-oidc-sign-in

## What ran

- Keycloak 26.4.7 from its release archive on Java 21, in `start-dev` mode with the realm file imported. The admin password came from a random file outside the repo.
- `sync-server` on the host, port 1235, with `OIDC_ISSUER` set to the local realm.
- The Vite dev server on `localhost:5174` with the OIDC settings.
- Headless Chromium through a Playwright script in the scratchpad. The script created a user with a random password through the admin API.
- A Node.js Hocuspocus client for the refusal checks.
- `docker compose config`. The session has no Docker daemon, so the stack did not start (ADR-0004).
- The agent stopped `sync-server` and Vite with SIGTERM afterwards. Keycloak keeps running for later rows.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 valid token | Browser sign-in, then the server log | verified | After sign-in the board synced. Two `connect` lines held the user's `sub` as `userId`. No log line held the name |
| REQ-001 | AC-2 bad tokens refused | Node.js client | verified | No token and a malformed token each got `refused: unauthorised`. The integration run covers expired, forged, and wrong-audience tokens with a local key set |
| REQ-001 | AC-3 fail closed | Start with no `OIDC_ISSUER` and no `AUTH_DISABLED` | verified | Exit code 1 with a level 50 line |
| REQ-002 | AC-1 sign in and return | Browser click-through | verified | The signed-out page showed **Sign in** and no canvas. Sign-in went to `localhost:8080` and came back to `#verify-board` with the name **Grace Hopper** and no connection banner. Screenshot checked |
| REQ-002 | Session survives reload | Browser reload | verified | The page stayed signed in. The session sat in session storage |
| REQ-002 | AC-2 sign out | Browser click-through | verified | **Sign out** returned to the **Sign in** button with no canvas |
| REQ-003 | AC-1 Compose runs Keycloak | `docker compose config` | verified | `quay.io/keycloak/keycloak:26.4` with `--import-realm` on 127.0.0.1:8080. `sync-server` gets the issuer. Without `KEYCLOAK_ADMIN_PASSWORD`, `compose config` exits 1 |
| REQ-003 | AC-2 realm holds no secrets | Read the realm file | verified | Public client `canvas-web`, PKCE S256, direct grants off, the `sync-server` audience mapper, no users, and no secret or password field |
| REQ-003 | AC-3 CI runs sign-in | PR workflow run | not-verifiable | The session cannot run GitHub Actions. The P4 CI wait checks the e2e job and its sign-in step |
