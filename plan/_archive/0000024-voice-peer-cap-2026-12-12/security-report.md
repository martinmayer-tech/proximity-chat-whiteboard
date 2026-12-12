# Security Report - Voice peer cap

**Feature:** 0000024-voice-peer-cap
**Version:** 0.10.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** canvas-web
**Review Scope:** the diff against `origin/main`

The feature bounds the voice links per browser. It changes no server code, no stored schema, and no package.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-501 | medium | availability | canvas-web | A crowd in one place made a full mesh in each browser | `meshLinks` caps links at 8 (`src/canvas-web/src/range.ts:58`). The answerer checks the same rule (`src/canvas-web/src/voice.ts:475`) | mitigated |
| S-1001 | low | auth | canvas-web | A peer could publish a false position to enter another's nearest set | Same reach as walking over on the board (S-702). The cap still bounds the links | accepted |
| S-1002 | low | availability | canvas-web | The `setLinkCap` test hook lets a page script raise its own cap | It changes only that page's own links, and the other end still applies its cap of 8. Row 12 removes test hooks from production builds | accepted |

No endpoint, query, template, file path from user input, or credential appears in the diff. The injection, path-traversal, and credential categories have no finding.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| No new package | not applicable | none | none | none |
