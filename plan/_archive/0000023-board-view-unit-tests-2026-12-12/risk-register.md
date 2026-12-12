---
title: "Risk Register - Board view unit tests"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.9.0"
---
# Risk Register - Board view unit tests

**Feature:** 0000023-board-view-unit-tests
**Version:** 0.9.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | The refactor changes drag, pan, or zoom behaviour | low | medium | The end-to-end suite runs unchanged | open |
| R-002 | technical | The incremental redraw leaves a stale or duplicate note | low | medium | `diffNotes` unit tests and the live notes end-to-end tests | open |
| R-003 | technical | Assumption A-001: `listNotes` order is the draw order | low | low | `BoardView` sets each container's z-index from that order | open |
