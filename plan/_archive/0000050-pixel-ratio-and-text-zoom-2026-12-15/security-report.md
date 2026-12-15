# Security Report - Pixel ratio and text zoom

**Feature:** 0000050-pixel-ratio-and-text-zoom
**Version:** 0.50.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** canvas-web
**Review Scope:** the diff against `origin/main`

The feature adds a pixel ratio watcher and zoom-based text resolution in `canvas-web`. No server, storage, or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-5001 | low | availability | canvas-web | High zoom text uses larger textures | A cap of 8 bounds each texture | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
