---
title: "Risk Register - SDK package"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.88.0"
---
# Risk Register - SDK package

**Feature:** 0000126-sdk-package
**Version:** 0.88.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | The package differs from the source that the tests cover | medium | medium | A test compares the exported names, and an outside project builds with it | open |
| R-002 | operational | An app keeps an old file and misses a fix | medium | medium | The guide has an update section | open |
