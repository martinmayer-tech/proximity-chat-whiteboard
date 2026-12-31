---
title: "Live protocol: proximity-server"
summary: "The socket of a space: the join, the frames in both directions, the limits, and the close codes."
---
# Live protocol

The types are in `src/proximity-model/src/protocol.ts`, which the service and the SDK share (ADR-0102). `contract/live-frames.yaml` holds the form of each frame, and a test compares the service with it (ADR-0108).

## Connect and join

- The address is `/api/v1/spaces/{space}/live`. The token never goes in the address.
- Each frame is JSON text of at most 16 KiB. The service ignores an unknown field.
- The first frame is `join`, within 10 seconds. The time also covers the token check.
- The service checks in this order: the token, the role, the origin, the expiry, and the ticket's presence. Then come the caps, and last the ticket itself. A join that a cap refuses uses up no ticket.
- A page may send up to 32 frames before its `welcome`. The service handles them after the join, in order.
- A client with no `Origin` header passes the origin check.

## Frames from the page

| Frame | Meaning |
|---|---|
| `{type: "join", accessToken, ticket?, position?}` | Enters the space. The app's entry decides whether it needs a ticket |
| `{type: "token", accessToken}` | Renews the token, for the same person and app |
| `{type: "move", position, facing?}` | Sets the position. Both numbers are finite and at most 1e9 from zero. `facing` is in degrees from 0 to 360, where 0 is up the page. Without it, the person faces nowhere |
| `{type: "voice", state}` | `off`, `muted`, or `live` |
| `{type: "audio"}` | Asks for a new audio token, while voice is not `off` |
| `{type: "ping"}` | Asks for a `pong`. The SDK sends one when nothing arrived for 15 seconds, because a browser hides the pings of the socket itself |
| `{type: "say", text, ref, position?}` | Sends a message. `ref` has 1 to 64 characters |

## Frames from the service

| Frame | Meaning |
|---|---|
| `{type: "welcome", peerId, userId, name, app, space, distances, nearest, maxLength, voice, people, messages, contract?}` | The first frame. `people` includes the person, and `messages` are oldest first. `contract` is the version of the contract, and services before 0.89.0 leave it out |
| `{type: "joined", person}` | Another person came |
| `{type: "changed", person}` | A voice state changed. The person also gets their own change |
| `{type: "left", peerId}` | Another person went |
| `{type: "moved", moves: [{peerId, position, facing?}]}` | New positions, never the reader's own |
| `{type: "message", message, ref?}` | `ref` goes only to the sender's own connection |
| `{type: "audio", url, token}` | Where and how to join the audio |
| `{type: "pong"}` | Answers a `ping`, to that page only. No answer means a dead path |
| `{type: "refused", code, ref?}` | One frame failed, and the socket stays open |

| Refusal | Cause |
|---|---|
| `invalid-text` | The text breaks a rule of "Messages" |
| `no-position` | Neither the frame nor the person has a position |
| `rate-limited` | Too many messages, or too many voice and audio frames |
| `voice-full` | The app's `maxVoice` people have voice on |
| `no-voice` | The service has no audio, or an `audio` frame came while voice is `off` |
| `audio-unavailable` | The audio server gave no token. After a `voice` frame the place goes back, and `changed` says `off`. The page then sends `voice` again, not `audio` |

## Positions

- A space sends at most one batch every 50 ms, with the newest position of each peer. It drops the positions between two batches.
- The welcome holds the positions that the others have now. A later position comes in the next batch, so a newcomer misses and repeats nothing.

## Voice

- A new audio token waits until an earlier removal has ended, and is always younger than it. The removal would otherwise revoke the new token.
- An `audio` frame gets no second answer while a token is on its way.
- When a person leaves voice or the socket ends, the service removes the peer from the audio. It tries 5 times, with a growing wait.
- At the start and every 15 seconds, the service also removes each participant without voice on. So an outage or a crash leaves nobody behind.
- The same sweep ends the voice of a person who publishes more than 2 tracks. The others then get `changed` with `off`. The SDK publishes one, and takes one from each person.

## Messages

- The service trims the text and turns each CRLF into a line break. The text must hold a character that shows.
- The length counts Unicode code points, not UTF-16 units.
- The service refuses control characters except the line break. It also refuses half surrogate pairs and the characters that override text direction.
- An id sorts by time as plain text. The service never makes the same id twice, also after a restart.
- A space keeps the newest messages in memory. A restart drops them.
- The service refuses a raw text longer than four units for each allowed character, plus 100. Send the trimmed text.
- When an app's share of the memory is full, its oldest messages go. Those of spaces without people go first.

## Limits

| Limit | Value | Past it |
|---|---|---|
| Frames of one connection | 60 a second on average, 240 at once | 4400 `too-many-frames` |
| Voice and audio frames of one connection | 10 in 10 seconds. `off` always works | `rate-limited` |
| Messages of one person or agent in one app | The app's `perWindow` and `windowSeconds` | `rate-limited` |
| Memory of all messages | 8 MiB in the service, in equal shares for each app. A message counts its text, its names, and 640 bytes | The app's oldest messages go |
| Tracks of one person in the audio | 2 | The service ends the voice within 15 seconds or so |
| Connections of one person in one app | 10 | 4429 `connections` |
| Connections in one space | The app's `maxPeople` | 4409 `full` |
| Spaces of one app | 1,000. A new one takes the place of the one that stood empty longest, whose messages go | 1013 `spaces`, when every space has people |
| Unread bytes of one reader | 1 MiB on top of its welcome | 1013 `slow` |
| Missed pings | One, every 30 seconds | The socket ends with no close frame |

## Close codes

| Code | Reason text | Meaning |
|---|---|---|
| 4400 | `frame`, `too-many-frames` | A bad frame, or too many |
| 4401 | `token`, `expired` | A bad or expired token, or a renewal for another person or app |
| 4403 | `ticket`, `origin`, `app`, `removed` | No valid ticket, a wrong origin, an unknown app or a backend's token, or a removal |
| 4408 | `join` | No finished join within 10 seconds |
| 4409 | `full` | The space is full |
| 4429 | `connections` | Too many connections of one person |
| 1013 | `auth`, `slow`, `spaces` | No token check can run now, the reader is too slow, or every space of a full app has people |
| 1012 | `restart` | The service restarts |
| 1009 | None | The frame is over 16 KiB. The socket library closes before the service reads it |

A page has 5 seconds to answer the close frame, or 1 second if it never joined. The service then cuts the connection.

When the sign-in is down, a renewal closes nothing. The old token counts until it ends, and the socket then closes with 4401.
