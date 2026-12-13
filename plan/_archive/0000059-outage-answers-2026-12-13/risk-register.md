---
title: "Risk Register - Outage answers"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.32.0"
---
# Risk Register - Outage answers

**Feature:** 0000059-outage-answers
**Version:** 0.32.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | A token fault reads as an outage and keeps a bad sign-in | low | medium | the page keeps refusing the board until the token works, so nothing opens | open |
| R-002 | technical | Agents treat 503 as a stop | low | low | agent-mcp passes the error code through | open |
