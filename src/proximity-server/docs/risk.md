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
| R-005 | One signed-in person takes every place on a shared relay | low | medium | The guide in `deploy/shared-server` says how to end it. Backlog 0000125 holds the fix | open |
| R-006 | One person fills the memory with messages | medium | high | Messages stay under 8 MiB, in equal shares for each app. In a 256 MB container, the flood of the review stays under 200 MB | open |
| R-007 | A changed page publishes many voices | low | medium | The SDK takes one from each person, and the sweep ends the voice of a person with more than 2 | open |
