---
title: "Proximity client risk"
summary: "The risk level of proximity-client."
---
# Risk

The component risk level is medium.

## Register rows

| ID | Description | Likelihood | Impact | Mitigation | Status |
|----|-------------|------------|--------|-----------|--------|
| R-001 | A browser blocks sound until the person clicks | medium | low | The page joins voice from a click | accepted |
| R-002 | A change in `livekit-client` breaks the placed audio | low | medium | Browser tests measure the sound in CI | open |
| R-003 | A network blocks the ports of LiveKit | medium | medium | A relay takes over where the operator sets one | open |
| R-004 | A changed page publishes many voices, and costs each listener the traffic | low | medium | The SDK takes one microphone track from each person | open |
