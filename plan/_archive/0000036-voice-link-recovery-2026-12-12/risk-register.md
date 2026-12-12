---
title: "Risk Register - Voice link recovery"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.24.0"
---
# Risk Register - Voice link recovery

**Feature:** 0000036-voice-link-recovery
**Version:** 0.24.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A link that fails at once rebuilds in a fast loop | low | low | ICE takes seconds to fail, and each rebuild waits for a sync | open |
| R-002 | technical | Pacing delays link set-up on a busy board | medium | low | The bucket sends 10 at once | open |
| R-003 | technical | A voice end-to-end test depends on signal timing | low | medium | The full suite runs in P2 and P3 | open |
