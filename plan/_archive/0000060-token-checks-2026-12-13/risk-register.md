---
title: "Risk Register - Token checks"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.33.0"
---
# Risk Register - Token checks

**Feature:** 0000060-token-checks
**Version:** 0.33.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | A write still lands in the gap between the second check and the edit | low | low | the gap is one board open with no network wait | open |
| R-002 | technical | Closing the socket drops other boards on the same agent socket | low | low | an agent socket carries only that agent's boards | open |
