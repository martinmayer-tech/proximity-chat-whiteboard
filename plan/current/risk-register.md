---
title: "Risk Register - Proximity range"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.7.0"
---
# Risk Register - Proximity range

**Feature:** 0000007-proximity-range
**Version:** 0.7.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | The two ends disagree on range, so an offer goes unanswered | low | low | Both ends measure between the same published positions. The answerer accepts up to 2400 units | open |
| R-002 | technical | A link flaps as a cursor jitters at the radius | medium | medium | Open at 2000 and close at 2400 units | open |
| R-003 | technical | A pointer leave drops every link | medium | medium | `voice.position` holds the last cursor while the pointer is away | open |
| R-004 | security | A crafted position reaches a gain or panner with a non-finite value | low | medium | `parseVoice` bounds each coordinate to 1e9, and the server drops a bad state | open |
| R-005 | operational | A crowd in one place still opens a full mesh | medium | medium | Backlog 0000021. S-501 stays open for this case | open |
| R-006 | technical | Assumption A-001: awareness delivers each position to both ends within 500 ms | medium | low | An unanswered offer waits for the next move. NFR-001 allows 3 s | open |
