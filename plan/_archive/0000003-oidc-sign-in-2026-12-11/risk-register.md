---
title: "Risk Register - Sign-in"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.3.0"
---
# Risk Register - Sign-in

**Feature:** 0000003-oidc-sign-in
**Version:** 0.3.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | The browser and the container see different Keycloak URLs, so the issuer check fails | medium | high | `KC_HOSTNAME` fixes the issuer. `OIDC_JWKS_URL` points at the internal host | open |
| R-002 | operational | Keycloak starts slowly in CI | medium | low | Wait on the realm discovery URL with a time limit | open |
| R-003 | security | A test password or admin password lands in the repo or a log | low | high | Random values from environment variables. The realm file holds no users | open |
| R-004 | security | `AUTH_DISABLED` stays on in a shared stack | low | high | Only an explicit `true` turns it on. A warning line names it at start | open |
| R-005 | security | A token stays valid on an open socket after sign-out | medium | low | Tokens expire after 5 minutes. A new socket needs a new token | accepted |
| R-006 | technical | A reload loses the board name during the sign-in redirect | medium | medium | Keep the board hash in the OIDC state and restore it after the callback | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | Keycloak 26.4.7 runs from its release archive on Java 21 in the session | The sign-in e2e test runs only in CI | open |
| A-002 | A GitHub-hosted runner starts Keycloak with `docker run` | CI downloads the release archive instead | open |
