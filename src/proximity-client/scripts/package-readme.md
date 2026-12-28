# proximity-client

Positional voice and text for a web page. People hear and message those nearby.

```ts
import { joinSpace } from "proximity-client";

const chat = await joinSpace({ url, space, accessToken, ticket });
```

The page needs a running proximity service and an app in its list. The guides are in the repository of the service, in `src/proximity-client/docs/`:

- `add-to-your-app.md` sets up an app and installs or updates this file.
- `getting-started.md` explains each call, event, and error code.
