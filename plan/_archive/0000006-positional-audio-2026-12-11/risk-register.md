---
title: "Risk Register - Positional audio"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.6.0"
---
# Risk Register - Positional audio

**Feature:** 0000006-positional-audio
**Version:** 0.6.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | Chromium plays no remote WebRTC stream through Web Audio without a media element | high | high | Keep each audio element attached and muted | open |
| R-002 | technical | The AudioContext starts suspended and plays nothing | medium | medium | Make and resume it inside the join click | open |
| R-003 | technical | Fast cursor updates make clicks or zipper noise | medium | low | `setTargetAtTime` with a 50 ms time constant | open |
| R-004 | operational | A full e2e run passes the WebGL context limit again | medium | medium | A shared helper closes each test's contexts | open |
| R-005 | security | A crafted cursor gives a panner a non-finite value and throws | low | medium | `readPresence` in `board-model` bounds each coordinate to 1e9 | open |
| R-006 | technical | Headless Chromium lacks HRTF data, so the direction test fails | low | medium | Assumption A-001. The test can fall back to equal-power panning | open |
