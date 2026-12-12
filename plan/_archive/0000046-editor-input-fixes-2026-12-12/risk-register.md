---
title: "Risk Register - Editor input fixes"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.28.0"
---
# Risk Register - Editor input fixes

**Feature:** 0000046-editor-input-fixes
**Version:** 0.28.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | A future refusal reason needs sign-out | low | low | `signsOut` names the rule in one place | open |
| R-002 | technical | A browser sends a composing Enter with neither flag | low | low | Both the flag and key code 229 count | open |
| R-003 | technical | Focus on the canvas scrolls the page | low | low | Focus uses `preventScroll` | open |
