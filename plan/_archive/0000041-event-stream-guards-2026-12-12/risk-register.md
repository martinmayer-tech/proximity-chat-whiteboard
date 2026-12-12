---
title: "Risk Register - Event stream guards"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.21.0"
---
# Risk Register - Event stream guards

**Feature:** 0000041-event-stream-guards
**Version:** 0.21.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A client sends a keep-alive data frame and loses its stream | low | low | Pings still work, and the contract says the stream takes no messages | open |
| R-002 | operational | The owner lock slows token issues | low | low | One lock per owner, held for one count and one insert | open |
| R-003 | security | Another socket error path stops the process | low | high | REQ-001 tests the server after the bad frame. The listener covers every `error` event | open |
