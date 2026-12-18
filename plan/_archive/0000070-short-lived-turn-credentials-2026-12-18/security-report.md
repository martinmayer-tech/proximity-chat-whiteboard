# Security Report - Short-lived TURN credentials

**Feature:** 0000070-short-lived-turn-credentials
**Version:** 0.56.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** sync-server, canvas-web, deploy
**Review Scope:** the diff against `origin/main`

The feature removes the static TURN password from the page build. `sync-server` signs short-lived credentials with `TURN_SECRET`, and coturn checks them with the same secret.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-6701 | medium | access | deploy | Page users could read the static TURN password | `src/canvas-web/playwright.turn.config.ts` and `docker-compose.yml` no longer set one. Credentials expire after `TURN_TTL_SECONDS` | resolved |
| S-7001 | low | access | sync-server | A signed-in person can share a minted credential | It expires after one hour by default. `src/sync-server/src/turn-credentials.ts:30` sets the expiry | accepted |
| S-7002 | low | access | sync-server | With `AUTH_DISABLED=true`, anyone who reaches the route gets a credential | Startup already warns that auth is off (ADR-0007). Use it for local stacks only | accepted |
| S-7003 | low | disclosure | deploy | coturn takes `--static-auth-secret` on its command line, so a process list inside the container shows it | The container runs coturn alone. coturn 4.6 has no environment form of the flag | accepted |
| S-7004 | low | abuse | sync-server | The route has no rate cap | Each call costs one HMAC and needs a valid sign-in token | accepted |

The route never logs the secret or a credential. A bad setting names the setting and never its value (`src/sync-server/src/settings.ts`). The allow-origin header echoes listed origins only (`src/sync-server/src/turn-credentials.ts:50`).

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
