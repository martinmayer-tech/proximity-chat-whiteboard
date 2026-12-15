# Security Report - Voice same user tabs

**Feature:** 0000054-voice-same-user-tabs
**Version:** 0.46.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** canvas-web
**Review Scope:** the diff against `origin/main`

The feature filters voice peers by user id in `canvas-web`. No server, storage, or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-5401 | low | availability | canvas-web | Two people on one shared account hear no voice from each other | Each person signs in with an own account | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
