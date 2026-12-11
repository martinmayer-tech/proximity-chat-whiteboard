# Security Report - Sign-in

**Feature:** 0000003-oidc-sign-in
**Version:** 0.3.0

## Summary

**Overall Risk Assessment:** medium
**Components Reviewed:** sync-server, canvas-web, the realm file, Compose, app CI workflow
**Review Scope:** the diff against `origin/main`

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-201 | informational | auth | sync-server | jose checks signature, issuer, audience, and expiry, and allows RS256 only, so `none` and HMAC tricks fail (`src/sync-server/src/auth.ts`) | none | mitigated |
| S-202 | low | injection | sync-server | A client sends any token text | `auth.ts` refuses a token over 8,192 characters or outside the compact JWS form before it parses it | mitigated |
| S-203 | medium | data-exposure | canvas-web | The access token sits in session storage, so script injection on the page could read it. The page sends no CSP (backlog 0000015) | Ship the CSP from backlog 0000015 before a non-local deployment. React escapes the user's name | open |
| S-204 | medium | config | Compose | Keycloak runs in `start-dev` mode over HTTP (`docker-compose.yml`) | Fine for a stack bound to 127.0.0.1. A deployment needs production mode with TLS | accepted |
| S-205 | low | auth | realm file | Anyone who reaches Keycloak can register, and every user can open every board (`deploy/keycloak/whiteboard-realm.json`) | Board permissions sit out of scope. The stack binds to 127.0.0.1 | accepted |
| S-206 | low | auth | sync-server | An open socket outlives token expiry and sign-out | Tokens last 5 minutes. Each new socket needs a new token | accepted |
| S-207 | low | config | sync-server | `AUTH_DISABLED=true` admits anonymous clients | Only an explicit `true` turns it on. A warning line names it. Compose defaults it to `false` | mitigated |
| S-208 | informational | credentials | realm file, Compose, CI | The repo holds no user, password, or client secret. Compose refuses to start without `KEYCLOAK_ADMIN_PASSWORD`. CI masks a random password | none | mitigated |
| S-209 | low | data-exposure | sync-server | Logs could leak tokens or names | The log holds `userId` only. The checks found no name or token in the log | mitigated |
| S-210 | low | auth | canvas-web | A crafted callback could send the person to another page | oidc-client-ts checks `state`. The board hash comes from that stored state and stays on the same origin | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| `jose` | 6.3.1 | none | none | none |
| `oidc-client-ts` | 3.5.0 | none | none | none |
| Whole workspace (`pnpm audit`) | lock file at this commit | none | none | none |

## Risk Register Cross-Reference

| Risk | Status in code |
|------|----------------|
| R-001 issuer mismatch | Mitigated. `KC_HOSTNAME` and `OIDC_JWKS_URL` in `docker-compose.yml` |
| R-002 slow Keycloak start | Mitigated. The CI step waits up to 3 minutes on the discovery URL |
| R-003 password in repo or log | Mitigated, S-208 |
| R-004 `AUTH_DISABLED` left on | Mitigated, S-207 |
| R-005 token on an open socket | Accepted, S-206 |
| R-006 lost board name | Mitigated. The verification run returned to `#verify-board` |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Forged token | A client signs its own JWT | sync-server | medium | high | RS256 check against realm keys | none |
| Token theft | Script injection in the page | canvas-web | low | medium | React escaping, session storage only | CSP |
| Open registration | Anyone with Keycloak access | all | low | medium | Local bind | Board permissions |

## Recommendations

1. Ship the CSP from backlog 0000015 before a non-local deployment.
2. Run Keycloak in production mode with TLS before any deployment.
3. Add per-board permissions before the stack leaves one machine.

No critical or high finding is open.
