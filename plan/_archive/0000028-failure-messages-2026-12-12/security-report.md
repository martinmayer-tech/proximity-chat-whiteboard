# Security Report - Failure messages

**Feature:** 0000028-failure-messages
**Version:** 0.14.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** canvas-web
**Review Scope:** the diff against `origin/main`

The feature adds a refusal banner and board start messages to `canvas-web`. It changes no stored schema and no package.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-2801 | low | injection | canvas-web | A server reason could carry markup or misleading text | The banner maps reasons to fixed sentences (`src/canvas-web/src/notices.ts:53`), and React renders them as text | mitigated |
| S-2802 | low | data-exposure | canvas-web | The console logs the server's refusal reason | The log keeps the first 64 characters (`src/canvas-web/src/notices.ts:29`). The reason is a short code with no secret | accepted |
| S-2803 | low | integrity | canvas-web | A refused page keeps edits only on the device, and a person may not notice | The banner says that changes stay on this device only | mitigated |

The origin in the banner comes from `location.origin`, not from the server. No endpoint, query, file path from user input, or credential appears in the diff.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| No new package | not applicable | none | none | none |
