# Security Report - Outage answers

**Feature:** 0000059-outage-answers
**Version:** 0.32.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** sync-server, canvas-web
**Review Scope:** the diff against `origin/main`

The feature changes how `sync-server` names a failed sign-in check. Every failed check still refuses. No schema or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-5901 | low | integrity | sync-server | A jose token fault outside the mapped list would read as an outage | The connection still fails closed, and the page keeps refusing the board | accepted |
| S-5902 | low | availability | sync-server | 503 tells a caller that the key server or database is down | The code names no host or detail, and only a caller past the origin check sees it | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
