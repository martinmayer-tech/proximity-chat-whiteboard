/**
 * How long a JWT still lasts, in milliseconds. The service checks the token, so this only plans a renewal.
 * A clock that is behind would show too much time, so the token's own life is the limit.
 */
export function lifeLeft(token: string): number | null {
  try {
    const payload = (token.split(".")[1] ?? "").replaceAll("-", "+").replaceAll("_", "/");
    const { exp, iat } = JSON.parse(atob(payload)) as { exp?: unknown; iat?: unknown };
    if (typeof exp !== "number") return null;
    const left = exp * 1000 - Date.now();
    return typeof iat === "number" ? Math.min(left, (exp - iat) * 1000) : left;
  } catch {
    // An app may use another kind of token. The service then closes the socket at its end, and the SDK joins again.
    return null;
  }
}
