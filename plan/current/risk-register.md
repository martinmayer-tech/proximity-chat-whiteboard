---
title: "Risk Register - Voice signalling hardening"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.68.0"
---
# Risk Register - Voice signalling hardening

**Feature:** 0000085-voice-signalling-hardening
**Version:** 0.68.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A real answer gets dropped after a rebuild | low | low | The fresh offer gets its own answer | open |
| R-002 | operational | A flapping link waits up to 60 s | low | medium | A timer syncs once the window passes | open |
