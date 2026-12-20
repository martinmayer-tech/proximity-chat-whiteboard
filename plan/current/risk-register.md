---
title: "Risk Register - Mutation testing"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.65.0"
---
# Risk Register - Mutation testing

**Feature:** 0000090-mutation-testing
**Version:** 0.65.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | `sync-server` mutation runs too long for each pull request | medium | medium | Per-test coverage, a time limit, and a nightly fallback | open |
| R-002 | technical | Stryker 10.2.0 fails with Vitest 5.1.2 | low | high | A local run proves it first | open |
| R-003 | technical | Timing-based tests turn mutants into timeouts | medium | low | Stryker counts a timeout as killed | open |
