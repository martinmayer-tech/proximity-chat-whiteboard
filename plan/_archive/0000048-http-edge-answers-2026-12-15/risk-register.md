---
title: "Risk Register - HTTP edge answers"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.44.0"
---
# Risk Register - HTTP edge answers

**Feature:** 0000048-http-edge-answers
**Version:** 0.44.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A client that upgrades under `/api/` for board sync breaks | low | low | `canvas-web` and `agent-mcp` use the root path | open |
