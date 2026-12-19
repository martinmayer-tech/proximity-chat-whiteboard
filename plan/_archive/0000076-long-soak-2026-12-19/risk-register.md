---
title: "Risk Register - Long soak"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.61.0"
---
# Risk Register - Long soak

**Feature:** 0000076-long-soak
**Version:** 0.61.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | performance | The job is the slowest check on each PR | high | low | It runs in parallel with the other jobs | accepted |
| R-002 | reliability | A runner fails the heap bound under 100 clients | low | medium | A local run checks the bound first | open |
