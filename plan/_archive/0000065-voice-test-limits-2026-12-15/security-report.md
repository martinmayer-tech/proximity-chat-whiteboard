# Security Report - Voice test limits

**Feature:** 0000065-voice-test-limits
**Version:** 0.38.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** canvas-web
**Review Scope:** the diff against `origin/main`

The feature changes test helpers and two end-to-end tests in `canvas-web`. No product code, data, network, or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-6501 | low | integrity | canvas-web | A retry can pass a rare slow link | Each try must meet the same limit, and a miss reports the closest read | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
