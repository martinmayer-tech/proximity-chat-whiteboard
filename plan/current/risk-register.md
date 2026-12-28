---
title: "Risk Register - Owner edit rate cap"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.79.0"
---
# Risk Register - Owner edit rate cap

**Feature:** 0000089-owner-edit-rate-cap
**Version:** 0.79.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | A large board gives its agents few edits a second | medium | low | The docs state the budget, and 429 tells the client to wait | accepted |
| R-002 | technical | A second instance doubles the limits | low | low | ADR-0004 runs one instance | accepted |
