---
title: "Risk Register - Board size cap"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.11.0"
---
# Risk Register - Board size cap

**Feature:** 0000025-board-size-cap
**Version:** 0.11.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A full board refuses a delete | low | medium | The rule allows an update that does not grow the state | open |
| R-002 | operational | The measure costs CPU on a large board | medium | low | The measure runs only past 3/4 of the cap | open |
| R-003 | technical | A refused client keeps retrying the same update | medium | low | The provider backs off. Row 14 shows the person a banner | open |
| R-004 | security | Many boards each up to the cap still fill the disk | low | medium | Sign-in limits who can open boards. A quota stays out of scope | open |
