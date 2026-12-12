# Security Report - Startup settings

**Feature:** 0000045-startup-settings
**Version:** 0.27.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** sync-server, canvas-web
**Review Scope:** the diff against `origin/main`

The feature makes each startup setting fail loud or fall back to its default. No schema or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-4501 | low | availability | sync-server | A blank `PORT` or `HOST` from Compose broke startup or bound an odd interface | Blank counts as unset (`src/sync-server/src/settings.ts:5`) | mitigated |
| S-4502 | low | authentication | sync-server | An issuer with a trailing slash refused every valid token | Both issuer forms pass (`src/sync-server/src/auth.ts:35`) | mitigated |
| S-4503 | low | misconfiguration | sync-server | An issuer with no scheme started a server that refused every token | Startup stops and names the setting (`src/sync-server/src/settings.ts:22`) | mitigated |
| S-4504 | low | misconfiguration | canvas-web | A blank build value pointed the page at an empty URL | Blank counts as unset (`src/canvas-web/src/settings.ts:8`) | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
