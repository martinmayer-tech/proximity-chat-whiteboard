# Security Report - Token name format characters

**Feature:** 0000047-token-name-format-chars
**Version:** 0.42.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** sync-server
**Review Scope:** the diff against `origin/main`

The feature widens one name rule in `sync-server`. No storage, network, or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-4701 | low | integrity | sync-server | Tokens issued before this release keep their names | Tokens expire within 90 days, and people can revoke them | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
