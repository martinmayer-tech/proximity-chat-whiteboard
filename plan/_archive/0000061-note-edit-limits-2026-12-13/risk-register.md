---
title: "Risk Register - Note edit limits"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.34.0"
---
# Risk Register - Note edit limits

**Feature:** 0000061-note-edit-limits
**Version:** 0.34.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | The single walk reads Yjs item fields that the typings mark public but the docs don't cover | low | medium | the surrogate and merge tests cover the anchors | open |
| R-002 | technical | A second commit that callers expect to work now does nothing | low | low | no caller commits twice. `canvas-web` closes the editor on commit | open |
