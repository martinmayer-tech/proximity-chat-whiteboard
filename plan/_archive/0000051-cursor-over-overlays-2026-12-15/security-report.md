# Security Report - Cursor over overlays

**Feature:** 0000051-cursor-over-overlays
**Version:** 0.47.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** canvas-web
**Review Scope:** the diff against `origin/main`

The feature moves cursor listeners to the board host in `canvas-web`. No server, storage, or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-5101 | low | privacy | canvas-web | The cursor now also moves over the voice bar | The point is the true pointer place on the board | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
