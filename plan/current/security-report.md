# Security Report - Proximity range

**Feature:** 0000007-proximity-range
**Version:** 0.7.0

## Summary

**Overall Risk Assessment:** medium
**Components Reviewed:** board-model, canvas-web
**Review Scope:** the diff against `origin/main`

The feature changes no server code, no stored schema, and no package. The medium rating comes from S-501, which the range narrows but does not close.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-501 | medium | availability | canvas-web | Each browser links to every voice peer within range (`src/canvas-web/src/voice.ts:328`). A crowd gathered in one place still makes a full mesh | Backlog 0000021 proposes a link cap. The range closes links to distant peers, so a spread-out board no longer opens a full mesh | open |
| S-701 | low | injection | board-model | A client could send a crafted `voice.position` that reaches a gain or panner | `parseVoice` in `src/board-model/src/presence.ts:67` accepts only finite numbers within 1e9. A malformed position drops the whole presence on the server | mitigated |
| S-702 | low | auth | canvas-web | A peer could send an offer from out of range to force a link | The answerer checks the distance before it opens a link (`src/canvas-web/src/voice.ts:455`). A peer could still publish a false position to get in range, which equals walking over on the board | mitigated |
| S-703 | low | data-exposure | canvas-web | While a person's pointer is off the board, `voice.position` shares their last cursor or view centre with the board | Peers already saw that cursor. ADR-0011 accepts it, as presence is shared by design | accepted |
| S-602 | low | data-exposure | canvas-web | `window.__voice` now also exposes each peer's distance and range gain | Same rating as in 0000006. Gate the hooks behind a test build before a non-local deployment | accepted |

No new endpoint, query, template, file path from user input, or credential appears in the diff. The path-traversal and credential categories have no finding.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| No new package | not applicable | none | none | none |
| Whole workspace (`pnpm audit --prod`) | lock file at this commit | none | none | none |

## Risk Register Cross-Reference

| Risk | Status in code |
|------|----------------|
| R-001 the ends disagree on range | Mitigated. Both ends measure between the same positions, and the answerer accepts up to 2400 units. Verification saw no half-open link |
| R-002 links flap at the edge | Mitigated. Links open at 2000 and close beyond 2400 units |
| R-003 a pointer leave drops links | Mitigated. Verification kept all three links after a pointer leave |
| R-004 crafted position | Mitigated, S-701 |
| R-005 crowd in one place | Open, S-501 and backlog 0000021 |
| R-006 awareness delay | Did not occur. Links opened within the 4 s wait of each step |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Crafted position | A non-finite or huge `voice.position` | board-model | low | medium | `parseVoice` bounds | none |
| Browser overload | Many voice peers in one place | canvas-web | medium | medium | The hearing radius | Link cap, backlog 0000021 |

## Recommendations

1. Add the link cap of backlog 0000021 before a non-local deployment.
2. Gate the `__voice` test hooks behind a test build before a non-local deployment.

No critical or high finding is open.
