import { UserManager, WebStorageStateStore, type User } from "oidc-client-ts";
import { useEffect, useMemo, useState } from "react";
import { clientIdFrom } from "./settings.ts";
import { boardNameFromHash } from "./board-name.ts";
import { clearOfflineCopies } from "./offline-copy.ts";

/** OIDC settings from the build. With no authority, the page skips sign-in (ADR-0007). */
export interface AuthConfig {
  authority: string;
  clientId: string;
}

export function authConfig(): AuthConfig | null {
  const authority = import.meta.env.VITE_OIDC_AUTHORITY;
  if (!authority) return null;
  return { authority, clientId: clientIdFrom(import.meta.env.VITE_OIDC_CLIENT_ID) };
}

export function createUserManager(config: AuthConfig): UserManager {
  const home = `${location.origin}/`;
  return new UserManager({
    authority: config.authority,
    client_id: config.clientId,
    redirect_uri: home,
    post_logout_redirect_uri: home,
    response_type: "code",
    scope: "openid profile",
    automaticSilentRenew: true,
    // Session storage ends with the tab, so a shared computer keeps no session.
    userStore: new WebStorageStateStore({ store: sessionStorage }),
    // The sign-in state holds the PKCE verifier, so it stays in the tab too (ADR-0092).
    stateStore: new WebStorageStateStore({ store: sessionStorage }),
  });
}

/** The name to show for a signed-in person. */
export function displayName(user: User): string {
  return user.profile.name ?? user.profile.preferred_username ?? user.profile.sub;
}

interface RedirectState {
  hash?: string;
  /** Set on a sign-in that already replaced an expired one. */
  retried?: boolean;
}

/** True when the page loads as the OIDC callback, with `state` and a `code` or an `error` in the query. */
function isCallback(): boolean {
  const query = new URLSearchParams(location.search);
  return query.has("state") && (query.has("code") || query.has("error"));
}

/** Takes the callback query out of the address and puts the board address back. */
function restoreHash(hash = ""): void {
  history.replaceState(null, "", `${location.pathname}${hash}`);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

/** A callback for a sign-in that another tab started, such as the tab of a mail link (ADR-0094). */
const STARTED_ELSEWHERE = "started-elsewhere";

/**
 * Handles a callback that brought no session. Keycloak ends the first tab's sign-in as expired once a second tab
 * used the mail link, so that sign-in starts again, once (ADR-0094).
 */
async function recoverSignIn(manager: UserManager, error: unknown): Promise<null | undefined | typeof STARTED_ELSEWHERE> {
  const { state, error_description: reason } = error as { state?: RedirectState; error_description?: string };
  restoreHash(state?.hash);
  if (reason === "authentication_expired" && state && !state.retried) {
    try {
      await manager.signinRedirect({ state: { hash: state.hash, retried: true } });
      // The page is on its way to Keycloak, so it keeps loading.
      return undefined;
    } catch {
      return null;
    }
  }
  // The library gives this case no error class of its own.
  return error instanceof Error && error.message.startsWith("No matching state") ? STARTED_ELSEWHERE : null;
}

/** The session calls. They stay the same objects across renders and renewals (ADR-0092). */
interface SessionCalls {
  /** Reads the current token, so a renewal needs no new callback. */
  accessToken: () => Promise<string>;
  expire: () => void;
  /** Runs `listener` after each token renewal. Returns a remover. */
  onRenewed: (listener: () => void) => () => void;
}

export type AuthState =
  | { status: "loading" }
  /** `startedElsewhere` is true when this tab got the answer to another tab's sign-in. */
  | { status: "signed-out"; signIn: () => void; startedElsewhere: boolean }
  | ({ status: "signed-in"; user: User; signOut: () => void } & SessionCalls);

function sessionCalls(manager: UserManager): SessionCalls {
  return {
    accessToken: async () => (await manager.getUser())?.access_token ?? "",
    expire: () => void manager.removeUser(),
    onRenewed: (listener) => {
      const onLoaded = () => listener();
      manager.events.addUserLoaded(onLoaded);
      return () => manager.events.removeUserLoaded(onLoaded);
    },
  };
}

/** Signs the person in and out and keeps the user current through silent renewal. */
export function useAuth(manager: UserManager): AuthState {
  const [user, setUser] = useState<User | null | undefined | typeof STARTED_ELSEWHERE>(undefined);
  const calls = useMemo(() => sessionCalls(manager), [manager]);

  useEffect(() => {
    let active = true;
    const load = async (): Promise<typeof user> => {
      if (isCallback()) {
        try {
          const signedIn = await manager.signinRedirectCallback();
          restoreHash((signedIn.state as RedirectState | undefined)?.hash);
          return signedIn;
        } catch (error) {
          return recoverSignIn(manager, error);
        }
      }
      const stored = await manager.getUser();
      return stored && !stored.expired ? stored : null;
    };
    void load().then((loaded) => active && setUser(loaded));
    const onLoaded = (loaded: User) => setUser(loaded);
    const onGone = () => setUser(null);
    manager.events.addUserLoaded(onLoaded);
    manager.events.addUserUnloaded(onGone);
    manager.events.addUserSignedOut(onGone);
    manager.events.addSilentRenewError(onGone);
    return () => {
      active = false;
      manager.events.removeUserLoaded(onLoaded);
      manager.events.removeUserUnloaded(onGone);
      manager.events.removeUserSignedOut(onGone);
      manager.events.removeSilentRenewError(onGone);
    };
  }, [manager]);

  if (user === undefined) return { status: "loading" };
  if (user === null || user === STARTED_ELSEWHERE) {
    return {
      status: "signed-out",
      signIn: () => void manager.signinRedirect({ state: { hash: location.hash } }),
      startedElsewhere: user === STARTED_ELSEWHERE,
    };
  }
  return {
    status: "signed-in",
    user,
    // Sign-out deletes this account's offline copies before it leaves the page (ADR-0049).
    signOut: () => void clearOfflineCopies(user.profile.sub, boardNameFromHash(location.hash), indexedDB).finally(() => void manager.signoutRedirect()),
    ...calls,
  };
}
