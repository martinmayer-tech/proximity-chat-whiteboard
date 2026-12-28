---
title: "Risk Register - Registration policy"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.77.0"
---
# Risk Register - Registration policy

**Feature:** 0000096-registration-policy
**Version:** 0.77.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | Someone locks another person out with wrong passwords | medium | low | Waits of 1 to 15 minutes, never permanent | open |
| R-002 | operational | The upgrade recreates Keycloak, and accounts get new ids | medium | medium | The changelog gives a copy step and the owner SQL | open |
| R-003 | technical | The sign-in retry loops | low | medium | One retry, marked in the sign-in state | open |
| R-004 | security | One person verifies many addresses and still makes many accounts | medium | low | Row 74 keeps them off other boards | accepted |
