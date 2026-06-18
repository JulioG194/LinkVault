import type { NextRequest } from "next/server";

const SESSION_COOKIE_NAMES = [
  "authjs.session-token",
  "__Secure-authjs.session-token",
] as const;

export function getSessionCookieName(secure = false): string {
  return secure
    ? "__Secure-authjs.session-token"
    : "authjs.session-token";
}

/**
 * Reads the Auth.js session cookie without a database lookup.
 * Safe for Edge middleware — full session validation happens in server code via auth().
 */
export function getSessionTokenFromRequest(
  request: NextRequest,
): string | undefined {
  for (const name of SESSION_COOKIE_NAMES) {
    const value = request.cookies.get(name)?.value;
    if (value) {
      return value;
    }
  }

  return undefined;
}

export function hasSessionCookie(request: NextRequest): boolean {
  return getSessionTokenFromRequest(request) !== undefined;
}
