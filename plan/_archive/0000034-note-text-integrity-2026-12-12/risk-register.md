---
title: "Risk Register - Note text integrity"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.19.0"
---
# Risk Register - Note text integrity

**Feature:** 0000034-note-text-integrity
**Version:** 0.19.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A commit maps to the wrong place after remote edits | low | medium | Relative positions, and tests with edits on both sides | open |
| R-002 | technical | Wider diff ranges still split a pair in some edit | low | medium | Tests for shared high and low surrogates | open |
| R-003 | operational | An open editor holds many relative positions | high | low | One editor at a time, at most 2001 positions | open |
