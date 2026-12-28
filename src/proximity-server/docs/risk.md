---
title: "Proximity server risk"
summary: "The risk level of proximity-server."
---
# Risk

The component risk level is medium, because it decides who hears whom.

## Register rows

| ID | Description | Likelihood | Impact | Mitigation | Status |
|----|-------------|------------|--------|-----------|--------|
| R-001 | A page reaches a space that its person may not enter | low | high | Tickets come only from the app's backend. Tests try each wrong path | open |
| R-002 | LiveKit changes a rule that the design needs | low | high | CI checks the rules against a fixed version | open |
| R-003 | A changed browser claims a false position | medium | low | Others see it there. Private talk needs its own space | accepted |
| R-004 | A restart ends every call | medium | low | Each page joins again by itself | accepted |
