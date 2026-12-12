# Security Report - Bundle split

**Feature:** 0000029-bundle-split
**Version:** 0.15.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** canvas-web
**Review Scope:** the diff against `origin/main`

The feature changes how the `canvas-web` build splits its scripts. It changes no stored schema and no package.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-2901 | low | integrity | canvas-web | More script files could widen what the page loads from other sources | Every chunk loads from `'self'`, and `script-src` still allows `'self'` only. The split page test fails on any policy violation | mitigated |
| S-2902 | low | supply-chain | canvas-web | Two unit tests run a full Vite build inside the test process | The build reads only the repository and writes to a new temporary folder, which the test removes (`src/canvas-web/src/production-build.ts:12`) | accepted |

No endpoint, query, user input, or credential appears in the diff.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| No new package | not applicable | none | none | none |
