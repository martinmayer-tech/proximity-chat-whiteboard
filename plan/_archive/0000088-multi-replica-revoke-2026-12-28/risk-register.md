---
title: "Risk Register - Multi-replica revoke"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.82.0"
---
# Risk Register - Multi-replica revoke

**Feature:** 0000088-multi-replica-revoke
**Version:** 0.82.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | Each server uses one more database connection | high | low | PostgreSQL allows 100 by default, and a server now uses 6 | accepted |
| R-002 | security | An operator reads this row as support for several servers | medium | medium | The quirks and the ADR say that board edits don't sync between servers | open |
