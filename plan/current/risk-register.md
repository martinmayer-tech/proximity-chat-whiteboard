---
title: "Risk Register - Voice peer cap"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.10.0"
---
# Risk Register - Voice peer cap

**Feature:** 0000024-voice-peer-cap
**Version:** 0.10.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | A link flaps when two peers swap rank at the edge of a nearest set | medium | low | Ties fall to the client id. The range gap still applies | open |
| R-002 | technical | The two ends disagree on a pair, so a link half opens | low | low | Both ends compute both nearest sets from the same positions. The answerer checks the same rule | open |
| R-003 | operational | A member of a group of more than 9 misses some voices | low | medium | Each person keeps the 8 nearest voices | open |
| R-004 | security | A false position pushes a peer into a nearest set | low | low | Same as walking over on the board (S-702). The cap still bounds the links | open |
