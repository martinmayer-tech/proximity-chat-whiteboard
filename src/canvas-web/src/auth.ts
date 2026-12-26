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
    // The sign-in state holds the PKCE verifier, so it stays in the tab too (ADR-0088).
    stateStore: new WebStorageStateStore({ store: sessionStorage }),
  });
}

/** The name to show for a signed-in person. */
export function displayName(user: User): string {
  return user.profile.name ?? user.profile.preferred_username ?? user.profile.sub;
}

interface RedirectState {
  hash?: string;
}

/** True when the page loads as the OIDC callback, with `code` and `state` in the query. */
function isCallback(): boolean {
  const query = new URLSearchParams(location.search);
  return query.has("code") && query.has("state");
}

/** The session calls. They stay the same objects across renders and renewals (ADR-0088). */
interface SessionCalls {
  /** Reads the current token, so a renewal needs no new callback. */
  accessToken: () => Promise<string>;
  expire: () => void;
  /** Runs `listener` after each token renewal. Returns a remover. */
  onRenewed: (listener: () => void) => () => void;
}

export type AuthState =
  | { status: "loading" }
  | { status: "signed-out"; signIn: () => void }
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
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const calls = useMemo(() => sessionCalls(manager), [manager]);

  useEffect(() => {
    let active = true;
    const load = async (): Promise<User | null> => {
      if (isCallback()) {
        try {
          const signedIn = await manager.signinRedirectCallback();
          const hash = (signedIn.state as RedirectState | undefined)?.hash ?? "";
          history.replaceState(null, "", `${location.pathname}${hash}`);
          window.dispatchEvent(new HashChangeEvent("hashchange"));
          return signedIn;
        } catch {
          history.replaceState(null, "", location.pathname);
          return null;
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
  if (user === null) {
    return { status: "signed-out", signIn: () => void manager.signinRedirect({ state: { hash: location.hash } }) };
  }
  return {
    status: "signed-in",
    user,
    // Sign-out deletes this account's offline copies before it leaves the page (ADR-0049).
    signOut: () => void clearOfflineCopies(user.profile.sub, boardNameFromHash(location.hash), indexedDB).finally(() => void manager.signoutRedirect()),
    ...calls,
  };
}
