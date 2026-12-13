---
title: "Risk Register - Timing checks"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.31.0"
---
# Risk Register - Timing checks

**Feature:** 0000056-timing-checks
**Version:** 0.31.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | The best round hides a slow path that runs only sometimes | low | low | the functions under test have no branches that depend on time | open |
