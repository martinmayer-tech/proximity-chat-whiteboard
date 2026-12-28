---
title: "Risk Register - Archive retention"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.78.0"
---
# Risk Register - Archive retention

**Feature:** 0000081-archive-retention
**Version:** 0.78.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | The rule deletes a state that an operator wants | low | medium | The changelog gives an export step | open |
| R-002 | security | A member forces resets on 7 days and pushes out older states | low | medium | The owner has a week to remove them | accepted |
| R-003 | technical | The delete slows a reset | low | low | It uses the index and reads no state | open |
