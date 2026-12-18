---
title: "Risk Register - Board soak test"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.57.0"
---
# Risk Register - Board soak test

**Feature:** 0000072-board-soak-test
**Version:** 0.57.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | reliability | Heap samples vary between runs and fail the soak | medium | low | Force a collection before each sample, and allow at least 32 MiB of growth | open |
| R-002 | operational | The soak adds about 4 minutes to the `unit` job | high | low | It runs as its own step, and `SOAK_SECONDS` can shorten it | accepted |
