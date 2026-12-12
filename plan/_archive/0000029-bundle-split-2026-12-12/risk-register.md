---
title: "Risk Register - Bundle split"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.15.0"
---
# Risk Register - Bundle split

**Feature:** 0000029-bundle-split
**Version:** 0.15.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A group moves a module that PixiJS needs before its renderers load | low | high | The browser test draws and syncs a note on the built page | open |
| R-002 | technical | A Vite upgrade renames the `codeSplitting` option | medium | low | The build test fails without the named chunks | open |
| R-003 | operational | The two build tests slow the unit run | low | low | Each build takes about one second | open |
