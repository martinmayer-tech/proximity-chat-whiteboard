---
title: "Risk Register - Editor text on board switch"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.45.0"
---
# Risk Register - Editor text on board switch

**Feature:** 0000038-editor-text-on-board-switch
**Version:** 0.45.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A flush throws and stops the destroy | low | low | `destroy` catches each flush error | open |
