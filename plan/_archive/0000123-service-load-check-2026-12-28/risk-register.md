---
title: "Risk Register - Service load check"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.87.0"
---
# Risk Register - Service load check

**Feature:** 0000123-service-load-check
**Version:** 0.87.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | Browsers in the check use more processor than the service, and hide its limit | high | medium | The check reads the use of each process apart | open |
| R-002 | operational | A busy runner fails the check with no fault in the code | medium | medium | Limits leave room, and each number has its own message | open |
