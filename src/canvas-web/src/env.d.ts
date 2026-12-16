interface ImportMetaEnv {
  readonly VITE_SYNC_URL?: string;
  readonly VITE_OIDC_AUTHORITY?: string;
  readonly VITE_OIDC_CLIENT_ID?: string;
  /** JSON list of ICE servers for voice. Without it, voice uses host candidates only. */
  readonly VITE_ICE_SERVERS?: string;
  readonly VITE_ICE_POLICY?: string;
}
