---
title: "Verification Report - 0000123-service-load-check"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000123-service-load-check

## What ran

- The load check here and in CI.
- A security review of the whole service by a subagent.
- The memory attack from the review, against the fixed code.

## Results

| Requirement | Criterion | Outcome | Observation |
|-------------|-----------|---------|-------------|
| REQ-001 | AC-1 everyone hears everyone | verified | 20 people talked for 60 seconds, and no voice went missing |
| REQ-001 | AC-2 limits | verified | Each number past its limit fails alone and names itself |
| REQ-001 | AC-3 change | verified | One person left, one dropped and came back, and the others kept their sound |
| REQ-002 | AC-1 memory | verified | The attack reached 1,454 MB before, and at most 216 MB after. In a group of 256 MB it stayed at 165 MB |
| REQ-002 | AC-2 tracks | verified | A listener took one voice of a person with several tracks |
| REQ-003 | AC-1 numbers | verified | `sizing.md` names the test, the date, and the machine |
| REQ-003 | AC-2 review | verified | Both findings have a fix. The one open medium problem is backlog entry 0000125 |

## Not checked

- Real networks, lost packets, and many relayed calls.
- Messages and voice under full load at once.
- How speech at 24 kbit/s sounds to a person.
