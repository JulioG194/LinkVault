import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { hasSessionCookie } from "@/lib/auth/cookies";

const publicRoutes = ["/login", "/register"];

/**
 * Cookie-only auth gate for Edge middleware. Database session validation cannot
 * run here (postgres.js is Node-only). Server Components call auth() for the
 * real lookup; stale cookies are rejected there and redirect to /login.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublicRoute =
    publicRoutes.includes(pathname) || pathname.startsWith("/c/");
  const isAuthenticated = hasSessionCookie(request);

  if (!isAuthenticated && !isPublicRoute) {
    const loginUrl = new URL("/login", request.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthenticated && publicRoutes.includes(pathname)) {
    return NextResponse.redirect(new URL("/", request.nextUrl.origin));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
