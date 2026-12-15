# Security Report - Presence colour check

**Feature:** 0000053-presence-colour-check
**Version:** 0.41.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** board-model
**Review Scope:** the diff against `origin/main`

The feature adds one colour check to `readPresence` in `board-model`. No server, network, or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-5301 | low | availability | board-model | An edit to `USER_COLOURS` drops presence from clients with the old list | `sync-server` stamps every state with its own list | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
