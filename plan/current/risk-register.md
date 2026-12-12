---
title: "Risk Register - Presence ownership"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.23.0"
---
# Risk Register - Presence ownership

**Feature:** 0000042-presence-ownership
**Version:** 0.23.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A reload reuses a client id before the old socket closes | low | low | Yjs picks a new random id per document, and the close frees the id | open |
| R-002 | technical | A test relies on a second connection taking an id | low | low | The full suite runs in P2 and P3 | open |
| R-003 | security | Hocuspocus records an id although the hook dropped its state | low | high | REQ-002 checks the view and the signal `from` on a real server | open |
