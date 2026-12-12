---
title: "Risk Register - Note text schema"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.25.0"
---
# Risk Register - Note text schema

**Feature:** 0000043-note-text-schema
**Version:** 0.25.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A whole-text replace drops a concurrent edit on the same note | low | low | Only a note with an embed takes this path once | open |
| R-002 | technical | Hand-made `Y.XmlText` notes leave the view | low | low | No client writes them | open |
| R-003 | security | A client keeps adding embeds to force whole replaces | low | low | Each replace still stores the person's exact text | open |
