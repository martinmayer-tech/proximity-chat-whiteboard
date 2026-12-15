# Security Report - Stream revoke race

**Feature:** 0000040-stream-revoke-race
**Version:** 0.43.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** sync-server
**Review Scope:** the diff against `origin/main`

The feature adds a second token check to the event stream in `sync-server`. No storage, network, or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-4001 | low | confidentiality | sync-server | The Hocuspocus WebSocket keeps the same window between its check and its registration | The window lasts one store read, and the scope stays the token's boards | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
