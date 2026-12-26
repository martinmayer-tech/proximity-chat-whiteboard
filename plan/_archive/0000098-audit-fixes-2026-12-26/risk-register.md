---
title: "Risk Register - Audit fixes"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.74.0"
---
# Risk Register - Audit fixes

**Feature:** 0000098-audit-fixes
**Version:** 0.74.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | A refresh weakens the expiry check | low | high | Tests cover another user, a bad token, and no token | open |
| R-002 | operational | Denied ranges break a private relay | medium | low | `--allowed-peer-ip` opens one address (ADR-0089) | open |
