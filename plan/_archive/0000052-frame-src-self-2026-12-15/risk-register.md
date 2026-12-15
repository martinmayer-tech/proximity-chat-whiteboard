---
title: "Risk Register - Frame source self"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.40.0"
---
# Risk Register - Frame source self

**Feature:** 0000052-frame-src-self
**Version:** 0.40.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | A same-origin frame could load a page of the app inside itself | low | low | only same-origin pages load, and they follow the same policy | open |
