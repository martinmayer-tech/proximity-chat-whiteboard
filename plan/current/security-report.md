# Security Report - Voice rebuild gain

**Feature:** 0000064-voice-rebuild-gain
**Version:** 0.37.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** canvas-web
**Review Scope:** the diff against `origin/main`

The feature changes voice link upkeep in `canvas-web`. No data, network, or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-6401 | low | integrity | canvas-web | A signal sent before a close can still reach the peer | The peer's rebuild rule replaces a link on a fresh offer | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
