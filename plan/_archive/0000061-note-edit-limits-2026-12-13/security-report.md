# Security Report - Note edit limits

**Feature:** 0000061-note-edit-limits
**Version:** 0.34.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** board-model
**Review Scope:** the diff against `origin/main`

The feature changes the note text rules in `board-model`. No schema, route, or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-6101 | low | integrity | board-model | A merged note can keep a length past 2,000 characters through later edits | Edits can't grow it, and `listNotes` still cuts it to 2,000 | accepted |
| S-6102 | low | integrity | board-model | The item walk reads Yjs item fields | The merge and surrogate tests cover the anchors, and the Yjs version is pinned | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
