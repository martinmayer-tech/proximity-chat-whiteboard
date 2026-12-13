---
title: "Risk Register - Size check cost"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.30.0"
---
# Risk Register - Size check cost

**Feature:** 0000058-size-check-cost
**Version:** 0.30.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A board within a few updates of the cap measures each update | medium | low | such a board fills after a few more updates, and a refusal closes the writer's board | open |
| R-002 | security | A hostile client reconnects to a full board to force measures | low | medium | each reconnect also costs a full sync, so the measure adds little | open |
