---
title: "Risk Register - Board history compaction"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.62.0"
---
# Risk Register - Board history compaction

**Feature:** 0000077-board-history-compaction
**Version:** 0.62.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | Recovery loses a note change | medium | high | Tests for online, offline, and mid-edit closes. The archive keeps the old state | open |
| R-002 | technical | The clock check refuses a valid client and loops reconnects | low | high | Unit tests on the check. Recovery always builds a new document | open |
| R-003 | operational | The archive table grows without a limit | medium | low | One row per reset. Retention stays out of scope | accepted |
| R-004 | security | The archive keeps board content after a note delete | medium | medium | Same database access as `board_documents`. Recorded in the data docs | accepted |
| R-005 | technical | A 300-note reset takes over 1 second (A-001) | medium | low | Integration test times it | open |
