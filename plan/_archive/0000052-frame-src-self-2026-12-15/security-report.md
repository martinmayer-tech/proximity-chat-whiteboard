# Security Report - Frame source self

**Feature:** 0000052-frame-src-self
**Version:** 0.40.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** canvas-web
**Review Scope:** the diff against `origin/main`

The feature adds one source to the `frame-src` directive in `canvas-web`. No data, server, or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-5201 | low | integrity | canvas-web | The page can frame its own origin when sign-in is on | Same-origin pages follow the same policy, and `frame-ancestors 'none'` still blocks other sites | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
