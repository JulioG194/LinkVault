import "server-only";

import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { sessions } from "@/lib/db/schema";
import { getSessionCookieName } from "@/lib/auth/cookies";
import { SESSION_MAX_AGE } from "@/lib/auth/config";

/**
 * Creates a revocable database session and sets the Auth.js session cookie.
 * Credentials login uses this instead of the Credentials provider, which only
 * supports JWT sessions in Auth.js.
 */
export async function createDatabaseSession(userId: string): Promise<void> {
  const sessionToken = crypto.randomUUID();
  const expires = new Date(Date.now() + SESSION_MAX_AGE * 1000);

  await db.insert(sessions).values({
    sessionToken,
    userId,
    expires,
  });

  const cookieName = getSessionCookieName(
    process.env.AUTH_URL?.startsWith("https://") ?? false,
  );

  const cookieStore = await cookies();
  cookieStore.set(cookieName, sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: cookieName.startsWith("__Secure-"),
    expires,
  });
}

export async function deleteDatabaseSession(sessionToken: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.sessionToken, sessionToken));
}
