---
title: "Risk Register - Board membership"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.76.0"
---
# Risk Register - Board membership

**Feature:** 0000095-board-membership
**Version:** 0.76.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | A stranger opens an existing board first and owns it | low | medium | The quirks file shows how the operator lists owners and changes one | open |
| R-002 | operational | Agent tokens stop after the upgrade until their owner opens the board | high | low | The changelog says so | open |
| R-003 | security | An invite link reaches the wrong person | medium | medium | One use, 7 days, and a cancel button | open |
| R-004 | security | A removal misses a connection that joins at the same moment | low | high | The server checks again once the connection joins | open |
| R-005 | security | A removal reaches only the instance that serves it | low | high | One instance runs today, and row 80 adds more | open |
| R-006 | operational | The owner leaves, and nobody can invite | medium | low | The operator changes the owner with SQL | open |
