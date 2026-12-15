# Security Report - Offline copy per account

**Feature:** 0000037-offline-copy-per-account
**Version:** 0.39.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** canvas-web
**Review Scope:** the diff against `origin/main`

The feature changes the offline copy name and sign-out in `canvas-web`. No server, network, or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-3701 | low | confidentiality | canvas-web | A browser without `indexedDB.databases` keeps copies of boards other than the open one | Chromium and Firefox list databases. The copies stay under the account's own name, so no other account opens them | accepted |
| S-3702 | low | integrity | canvas-web | Sign-out drops edits that never reached the server | The person chose to sign out on a shared browser | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
