/** Reads `exp` from a JWT, in milliseconds since the epoch. The service checks the token, so this only plans a renewal. */
export function expiryOf(token: string): number | null {
  try {
    const payload = (token.split(".")[1] ?? "").replaceAll("-", "+").replaceAll("_", "/");
    const { exp } = JSON.parse(atob(payload)) as { exp?: unknown };
    return typeof exp === "number" ? exp * 1000 : null;
  } catch {
    // An app may use another kind of token. The service then closes the socket at its end, and the SDK joins again.
    return null;
  }
}
