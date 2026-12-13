# Security Report - Zoomed-out controls

**Feature:** 0000063-zoomed-out-controls
**Version:** 0.36.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** canvas-web
**Review Scope:** the diff against `origin/main`

The feature changes where `canvas-web` draws the delete button. No data, network, or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-6301 | low | integrity | canvas-web | A press on the outside button still deletes a note with no undo | The button now sits apart from the note, as ADR-0019 intends | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
