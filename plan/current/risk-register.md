---
title: "Risk Register - Shared server deployment"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.86.0"
---
# Risk Register - Shared server deployment

**Feature:** 0000122-shared-server-deployment
**Version:** 0.86.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | The real server differs from the rehearsal | medium | medium | The guide starts with checks, and each step names its undo | open |
| R-002 | operational | The new subnet restarts the other app once | high | low | The guide says so, and asks for an agreed time | open |
| R-003 | security | The relay opens a way into the private network | low | high | One allowed address, no TCP relay, and a test that another address fails | open |
