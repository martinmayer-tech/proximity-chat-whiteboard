# Proximity Voice Service

This service adds proximity voice and text to a web app. Each voice comes from the place of its speaker, and it gets quieter with distance.

## Parts

| Folder | What it does |
|--------|--------------|
| `src/proximity-server` | Checks tokens and tickets, and holds live positions and messages |
| `src/proximity-client` | The browser SDK, with a sample page |
| `src/proximity-model` | The distance rules and the message types that both use |
| `contract` | What an app can count on, with a version of its own |
| `deploy/shared-server` | The files that run the service on a server |

## Use it

- To add voice to your app, follow [Add proximity chat to your app](src/proximity-client/docs/add-to-your-app.md).
- To install the service on a server, follow the [shared server guide](deploy/shared-server/README.md).
- To see what a new version may change, read about [the contract](contract/README.md).

[Live Board](https://github.com/martinmayer-tech/live-board) is an app that uses this service.

## Work on the code

You need Node.js 22.12 or later, and pnpm.

```sh
pnpm install
pnpm run lint
pnpm run typecheck
pnpm run test
```

The browser tests also need LiveKit. `src/proximity-server/scripts/fetch-livekit.sh` downloads it for Linux, and `LIVEKIT_BIN` names the program. Then run `pnpm run e2e`.

## Licence

[MIT](LICENSE)
