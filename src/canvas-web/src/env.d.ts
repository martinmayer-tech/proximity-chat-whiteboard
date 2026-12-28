interface ImportMetaEnv {
  readonly VITE_SYNC_URL?: string;
  readonly VITE_OIDC_AUTHORITY?: string;
  readonly VITE_OIDC_CLIENT_ID?: string;
  /** Address of the voice service. Without it, the page has no voice (ADR-0103). */
  readonly VITE_PROXIMITY_URL?: string;
  /** Address of the media server, for the page's policy. The service names it to the page at run time. */
  readonly VITE_LIVEKIT_URL?: string;
}
