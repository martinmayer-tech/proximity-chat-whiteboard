---
title: "Risk Register - Peer input bounds"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.67.0"
---
# Risk Register - Peer input bounds

**Feature:** 0000084-peer-input-bounds
**Version:** 0.67.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | A stored note past 1e9 vanishes from view | low | low | The limit matches the cursor limit | open |
| R-002 | technical | A streamed read changes the stall error path | low | low | Tests cover stall, overflow, and bad JSON | open |
