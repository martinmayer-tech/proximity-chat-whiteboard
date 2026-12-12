---
title: "Risk Register - Failure messages"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.14.0"
---
# Risk Register - Failure messages

**Feature:** 0000028-failure-messages
**Version:** 0.14.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A refusal banner stays after the cause goes away | medium | low | The text asks for a reload, which retries | open |
| R-002 | technical | A slow but healthy start passes 10 seconds | low | low | A late start hides the message and shows the board | open |
| R-003 | security | A server puts its own text in the page | low | medium | The banner maps reasons to fixed sentences | mitigated |
| R-004 | technical | The e2e refusal depends on `localhost` reaching the dev server | low | medium | Chromium resolves `localhost` to 127.0.0.1, where Vite listens | open |
