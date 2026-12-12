# Security Report - Agent tokens

**Feature:** 0000030-agent-tokens
**Version:** 0.16.0

## Summary

**Overall Risk Assessment:** medium
**Components Reviewed:** sync-server
**Review Scope:** the diff against `origin/main`

The feature adds a token type, three HTTP routes, and the `agent_tokens` table to `sync-server`. It adds no package.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-3001 | medium | authentication | sync-server | Algorithm confusion could let one token kind pass as the other | The agent check allows only HS256 (`src/sync-server/src/agent-tokens.ts:98`), and the Keycloak check allows only RS256. A token with `alg` `none` goes to the Keycloak check and fails | mitigated |
| S-3002 | medium | authorisation | sync-server | A read token could change a board | `connectionConfig.readOnly` (`src/sync-server/src/server.ts:135`). A mutation run without it failed REQ-004 AC-2 | mitigated |
| S-3003 | medium | authorisation | sync-server | A forged or reused token id could reach another person's record | The check compares the record owner with the token subject (`src/sync-server/src/server.ts:72`). Revoke and list filter by owner | mitigated |
| S-3004 | medium | secrets | sync-server | A weak or leaked `AGENT_TOKEN_SECRET` lets someone sign tokens | Startup refuses fewer than 32 characters (`src/sync-server/src/main.ts:26`). A forged token still needs a live record | accepted |
| S-3005 | low | data-exposure | sync-server | A token could reach logs, caches, or the database | Logs name the token id only. Responses send `Cache-Control: no-store` (`src/sync-server/src/token-routes.ts:41`). The table holds no token | mitigated |
| S-3006 | low | denial-of-service | sync-server | Large bodies or many tokens could load the server | A 4096-byte body cap (`src/sync-server/src/token-routes.ts:76`) and 50 live tokens per person | mitigated |
| S-3007 | low | request-forgery | sync-server | A web page could call the routes from a browser | A disallowed `Origin` gets 403 (`src/sync-server/src/token-routes.ts:97`). The routes need a bearer token, not a cookie | mitigated |
| S-3008 | low | authorisation | sync-server | With `AUTH_DISABLED=true`, every caller shares the `anonymous` owner | The quirks doc states it. That setting already opens every board | accepted |
| S-3009 | low | session | sync-server | An open agent connection outlives its token's expiry | A revoke closes it. Risk P30-R-004 tracks it | accepted |

No SQL takes user text outside a parameter. Errors return a fixed code, and a 500 hides its cause (`src/sync-server/src/token-routes.ts:132`).

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| No new package | not applicable | none | none | none |
