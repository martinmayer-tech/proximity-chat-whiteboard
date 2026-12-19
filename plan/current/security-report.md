# Security Report - Long soak

**Feature:** 0000076-long-soak
**Version:** 0.61.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** CI
**Review Scope:** the diff against `origin/main`

The feature adds one CI job. It uses pinned actions, a trust-auth PostgreSQL service on the job network, and no secret.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| none | - | - | - | No finding | - | - |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
