# Security Report - Note text integrity

**Feature:** 0000034-note-text-integrity
**Version:** 0.19.0

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** board-model, canvas-web
**Review Scope:** the diff against `origin/main`

The feature changes how note text edits write to Yjs. No route, token, store, or dependency changes.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-3401 | low | integrity | board-model | A split surrogate pair corrupts text for every replica | `changedRange` widens to whole pairs (`src/board-model/src/notes.ts:157`). A fuzz run of 20000 edits found no mismatch | mitigated |
| S-3402 | low | integrity | canvas-web | The editor erases edits that others make while it is open | The editor commits through `beginTextEdit` (`src/canvas-web/src/board-view.ts:329`). Two-browser tests cover it | mitigated |
| S-3403 | low | denial-of-service | board-model | An open edit on long text holds many relative positions | At most 4002 positions for one open editor, freed on close | accepted |

No input reaches HTML, SQL, or a shell. The textarea keeps its 2000-character limit.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none new | - | none | none | none |

`pnpm audit --prod` found no known vulnerabilities.
