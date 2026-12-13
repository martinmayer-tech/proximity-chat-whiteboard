---
title: "Risk Register - Voice rebuild gain"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.37.0"
---
# Risk Register - Voice rebuild gain

**Feature:** 0000064-voice-rebuild-gain
**Version:** 0.37.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A drop removes a signal the new link needs | low | low | the new link queues its own signals after the drop | open |
