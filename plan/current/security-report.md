# Security Report - Token checks

**Feature:** 0000060-token-checks
**Version:** 0.33.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** sync-server
**Review Scope:** the diff against `origin/main`

The feature narrows what agent and person tokens can do. No schema or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-6001 | low | integrity | sync-server | A write can still land if a revoke falls between the second check and the board edit | The gap holds one board open with no network wait | accepted |
| S-6002 | low | availability | sync-server | Closing the socket on a revoke drops other boards on the same socket | An agent socket carries only that agent's boards | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
