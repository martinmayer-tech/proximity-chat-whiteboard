---
title: "Risk Register - Server hardening"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.66.0"
---
# Risk Register - Server hardening

**Feature:** 0000083-server-hardening
**Version:** 0.66.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | People lose sync for a moment at token expiry | high | low | The page reconnects at once with pending notes | open |
| R-002 | technical | An error inside `transact` leaves the document half-changed | low | high | The checks throw before `applyUpdate` runs | open |
| R-003 | operational | A slow database now fails calls instead of waiting | medium | low | Callers already map store errors to 503 | open |
| R-004 | security | The relay suite needs auth off with TURN on | high | low | An explicit `TURN_WITHOUT_AUTH=true` opt-in | open |
