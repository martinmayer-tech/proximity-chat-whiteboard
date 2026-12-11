---
title: "Discovery - 0000007-proximity-range"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000007-proximity-range

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ holds three components and plan/_archive/ holds 0000001 to 0000006` |
| Git pre-flight | `branch claude/determined-cray-gsbaps reset to origin/main at 4b52eac after PR 6 merged` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.6.0`
- Prior features (`plan/_archive/`): 0000001 to 0000006, all 11 DEC 2026.
- Constraining ADRs: ADR-0008 (presence on awareness), ADR-0009 (full WebRTC mesh), and ADR-0010 (one HRTF panner per voice).
- North-star goal: separate groups that work far apart don't disturb each other. Everyone can still move together into one big group.
- `VoiceMesh.syncPeers` opens one peer connection to every voice peer on the board. The lower client id sends the offer. An answerer opens a link on any offer from a voice peer.
- The listener position is the own cursor, then the last own cursor, then the view centre. Only the own page knows the last two. Peers see the cursor alone, and a pointer leave sets it to `null`.
- `parseVoice` in `board-model` keeps `muted` and drops every other field. `sync-server` stamps presence through it, so a new voice field needs a `board-model` change first.
- `sync-server` caps awareness updates at 30 per second per connection. A second field written on each cursor move would double the update count.
- Security report S-501 for 0000005 and 0000006 left the mesh size open. Roadmap row 0000007 names the range cap as its answer.
- The camera allows zoom from 0.1 to 8. At zoom 0.5, a 1280-pixel viewport spans 2560 world units, so a browser test can place cursors far apart.
- Backlog: 0000011 to 0000016, 0000019, and 0000020 are open. None touches the voice range.
- Repo instructions: none.
