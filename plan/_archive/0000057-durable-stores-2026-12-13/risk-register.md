---
title: "Risk Register - Durable stores"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.29.0"
---
# Risk Register - Durable stores

**Feature:** 0000057-durable-stores
**Version:** 0.29.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | A long outage keeps boards in memory | low | medium | the 4 MiB cap bounds each board, and the retry stores them on recovery | open |
| R-002 | technical | The unload guard holds a board that never stores | low | low | only a failed store adds a board, and a stop always unloads | open |
