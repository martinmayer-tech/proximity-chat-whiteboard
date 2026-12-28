---
title: "Risk Register - Idle board unload"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.81.0"
---
# Risk Register - Idle board unload

**Feature:** 0000079-idle-board-unload
**Version:** 0.81.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | performance | A board that people leave and open again loads from PostgreSQL each time | low | low | This is the behaviour today | accepted |
