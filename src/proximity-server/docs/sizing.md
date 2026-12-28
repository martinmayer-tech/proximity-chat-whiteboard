---
title: "Proximity server sizing"
summary: "What 20 people in one space cost in processor, memory, and traffic, and which server carries them."
---
# Sizing

## 20 people who all talk

Measured on 2026-12-28 with `pnpm run load-check`: 60 seconds, three runs, 4 cores.

| Part | Processor | Memory |
|------|-----------|--------|
| LiveKit | 0.24 cores | 232 MB |
| proximity-server | 0.03 cores | 136 MB |

| Traffic | Whole server | Each person |
|---------|--------------|-------------|
| Server to people | 23.7 Mbit/s | 1.18 Mbit/s |
| People to server | 1.35 Mbit/s | 0.07 Mbit/s |

The traffic comes from an earlier 20-second version of the check, in which nobody left. Network headers add about a fifth, so plan for 28 Mbit/s out.

The SDK sends speech at 24 kbit/s, and sends each packet's sound twice against loss. LiveKit's music default cost each person 2.09 Mbit/s.

## More people

Traffic out grows with the square of the people in range who talk, at about 73 kbit/s for each voice that someone hears.

| People in range | Calculated traffic out |
|-----------------|------------------------|
| 10 | 7 Mbit/s |
| 20 | 28 Mbit/s |
| 50 | 73 Mbit/s |

Each person hears 20 voices at most, so growth is linear after that.

## The server

- Keep 1 core and 1 GB free beside the other app. A server with 2 cores and 4 GB suits a small one.
- The provider must allow 50 Mbit/s out.
- 40 meeting hours a month send at most 500 GB, if all 20 talk all the time. With one speaker at a time, it is about 25 GB. Both numbers are estimates.

The limits in `deploy/shared-server/compose.yml` are right for 20 people. LiveKit used 24% of its core and 45% of its memory. The service used 6% and 53%. The check sends no messages, which add to that memory.

## One person's computer

The browser used 0.44 of a core with 19 voices placed in 3D, and about 1 GB of memory. The app's own page comes on top. The option `--full-page` measures it.

## Conditions

- Servers and browsers shared one machine and its loopback network.
- The 20 listeners play voices without the 3D effect, because one machine can't place 380 voices.
- The microphone is a steady test sound.
- In CI, the browsers fill the machine. There the check allows late sound, and holds the servers to the same limits.

Nobody measured real networks, lost packets, or calls through the relay. A relayed call also passes the relay, so its traffic counts there too.
