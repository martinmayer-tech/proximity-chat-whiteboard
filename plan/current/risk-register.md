---
title: "Risk Register - Proximity service and SDK"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.84.0"
---
# Risk Register - Proximity service and SDK

**Feature:** 0000115-proximity-server
**Version:** 0.84.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | A page reaches a space that its person may not enter | low | high | Tickets come only from the app's backend, and tests try each wrong path | open |
| R-002 | technical | LiveKit changes a rule that the design needs | low | high | CI runs the checks of the trial against a fixed version | open |
| R-003 | operational | One large pull request hides a fault | medium | medium | Separate subagents review the code for faults and for security before the merge | open |
