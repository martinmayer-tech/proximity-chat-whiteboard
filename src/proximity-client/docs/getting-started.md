---
title: "Getting started with the proximity SDK"
summary: "How an app developer adds positional voice and text to a web page with proximity-client."
---
# Getting started with the proximity SDK

The SDK lets people in your app hear and message those nearby. Your app needs no WebRTC code.

## Before you start

- An app in another repository installs the package file first. See [Add proximity chat to your app](add-to-your-app.md).
- The service knows your app: its Keycloak client, its web origins, and its distances. See `docs/` in `src/proximity-server/`.
- Your Keycloak client adds the audience `proximity-chat` to its access tokens.
- Your page runs on HTTPS or on `localhost`. Browsers give no microphone to other pages.
- A page with a Content-Security-Policy allows the service and the media server in `connect-src`.

## Join a space

```ts
import { joinSpace } from "proximity-client";

const chat = await joinSpace({
  url: "https://chat.example.com",
  space: "floor-2",
  accessToken: () => auth.getToken(),
  ticket: () => fetchTicket("floor-2"),
  position: { x: 100, y: 100 },
});

chat.on("people", (people) => draw(people));
chat.on("message", (message) => show(message));
map.onpointermove = (event) => chat.move({ x: event.offsetX, y: event.offsetY });
```

- `accessToken` returns a current token. The SDK calls it for each join and before the token ends, so refresh the token inside it.
- `ticket` returns a new one-time ticket from your backend for each join. Leave it out if your app has open entry.
- `move` sends about 20 positions a second. Call it as often as you like. It ignores a point whose coordinates aren't finite numbers, or lie past a billion.
- `signal` takes an `AbortSignal`, such as for a view that closes while the join still runs. The abort rejects the join with `aborted`.
- `people` and `messages` on the chat object hold the current lists. Each change makes a new array.

Show names and messages as text, never as HTML, because other people write them.

## Talk

```ts
talkButton.onclick = async () => {
  try {
    await chat.unmute();
  } catch (error) {
    if (error instanceof ChatError && error.code === "microphone-blocked") askForMicrophone();
  }
};
muteButton.onclick = () => chat.mute();
```

- Call `unmute` or `joinVoice` inside a click, because browsers start audio only then.
- `joinVoice({ muted: true })` lets a person listen first. It still asks for the microphone.
- The page fetches the audio code on the first voice join. A page without voice never loads it.
- `leaveVoice` turns the microphone off.
- `microphone` in the join options changes the settings of the microphone. Echo cancellation, noise suppression, and gain control are on by default.

## Turn a person

```ts
chat.face(90); // Faces right.
chat.face(null); // Faces nowhere, as before the first call.
```

The number is in degrees, clockwise. 0 faces up the page. You can call it as often as you like, such as on each step of a drag. Turning does two things:

- **The person's own ears turn.** Someone on their right at 0 degrees is on their left at 180.
- **Others hear them more quietly from behind.** The volume is full in front, 85% at the side, and 70% directly behind.

A person who never turns hears as if they face up the page, and sounds the same from every side. `person.facing` in `chat.people` tells where each person faces, or is absent. Turning never changes who hears whom.

## What a listener needs

The browser places each voice in space, with the small delay and the muffling that a head causes between two ears. The SDK turns this on, so a person sets nothing up. Direction still needs stereo sound at both ears:

- **Headphones:** through speakers, both ears hear every voice.
- **A stereo connection:** many Bluetooth headsets switch to mono while their own microphone is on. Another microphone, such as the one in the computer, avoids it.
- **No mono setting:** some people turn on mono audio in the accessibility settings of their device.

A page can't detect these. Offer a short test sound that moves from one side to the other.

## Send a message

```ts
await chat.send("Look at this one");
await chat.send("From over there", { x: 900, y: 40 });
```

The SDK trims the text. The promise resolves once the service has sent the message. It rejects with a code, such as `rate-limited`.

## Events

| Event | Value |
|---|---|
| `people` | Everyone in the space, this person included |
| `message` | One new message |
| `voice` | `{ status, muted, available }`. The status is `off`, `joining`, `on`, or `reconnecting` |
| `status` | `connected`, `reconnecting`, or `closed` |
| `hearing` | The peer ids whose voices play now |
| `speaking` | The peer ids of the people who talk now |
| `error` | A `ChatError` that no call reported |

`on` returns a function that stops the calls.

### Show who is talking

`speaking` holds this person and the people whose voices play on this page. Nobody out of range is in it. A person can have several tabs open, so match by `userId` if your page draws one icon for each person:

```ts
chat.on("speaking", (peerIds) => {
  const talking = new Set(chat.people.filter(({ peerId }) => peerIds.includes(peerId)).map(({ userId }) => userId));
  for (const icon of icons) icon.classList.toggle("talking", talking.has(icon.dataset.userId));
});
```

LiveKit decides who talks, from the loudness of the sound. The news can lag by about half a second. Before the first event, and at any other time, `chat.speaking` holds the current list.

To show how loud someone is, call `chat.level(peerId)` in your drawing loop. It gives a number from 0 to 1:

- It measures the voice at its source, so distance doesn't change it.
- It gives 0 for anyone whose voice doesn't play on this page, and for this person while muted.
- It follows each syllable, so ease towards it if your drawing should stay calm.
- In a browser that can't measure the microphone, this person's own level is 1 while they talk and 0 otherwise.

## When something fails

After a drop, the SDK joins again on its own with the newest position, and brings voice back. After `closed`, call `joinSpace` again.

The first join tells you about a failure instead. A failed `accessToken` or `ticket` rejects it at once. If each try fails, it rejects with `unreachable` after the fifth. Retry these yourself if your app should keep trying:

```ts
const RETRY = ["unreachable", "token-failed", "ticket-failed"];

async function joinPatiently(options: JoinOptions, wait = 5000): Promise<Chat> {
  try {
    return await joinSpace(options);
  } catch (error) {
    const again = error instanceof ChatError && RETRY.includes(error.code) && !options.signal?.aborted;
    if (!again) throw error;
    await new Promise((resolve) => setTimeout(resolve, wait));
    return joinPatiently(options, Math.min(wait * 2, 60_000));
  }
}
```

| Code | Meaning |
|---|---|
| `token-failed`, `ticket-failed` | Your own function failed. The error's `cause` holds the reason |
| `unauthorised`, `ticket-refused` | The service refused the token or the ticket twice |
| `origin-not-allowed`, `unknown-app` | The service's list of apps lacks this page or this client |
| `removed` | Your backend ended this person's access |
| `space-full`, `too-many-connections`, `voice-full` | A limit of your app or of the service |
| `unreachable` | The first join failed five times |
| `aborted` | Your `signal` stopped the join |
| `bad-frame` | The service could not read a frame. The SDK and the service may not match |
| `contract-mismatch` | The service speaks another major version of the contract. Update the SDK, or have the person reload an old page |
| `invalid-url`, `invalid-space` | `joinSpace` got an address or a space name that can't work |
| `invalid-position` | `joinSpace` or `send` got a point with bad coordinates |
| `invalid-text` | The message is empty, too long, or holds characters that the service refuses |
| `no-position` | The message has no point, and the person has no position yet |
| `rate-limited` | Too many messages in a short time |
| `connection-lost`, `no-reply`, `not-connected` | A message did not go through, or its fate is unknown. Voice also gives `not-connected` |
| `microphone-blocked`, `microphone-missing`, `microphone-lost` | The person refused, there is no free microphone, or it went away |
| `voice-cancelled` | The person left voice, or the space, while the voice join still ran |
| `audio-unavailable`, `no-voice`, `voice-removed` | The service has no audio now, has none at all, or ended this person's audio |

## Leave

```ts
await chat.leave();
```

## Try the sample

1. Run `pnpm sample` in `src/proximity-client`. The page opens at `http://127.0.0.1:5190`.
2. Add that origin to your app in the service's list of apps.
3. Fill in the address, the space, and a token.

## Test your app

`debug: true` in the join options adds `chat.debug`. It has `levels()` for the sound at each ear, `targets()` for the place of each voice, and `stats()` for the received audio.
