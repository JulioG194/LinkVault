import type { NextAuthConfig } from "next-auth";
import GitHub from "next-auth/providers/github";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "@/lib/db";
import {
  accounts,
  sessions,
  users,
  verificationTokens,
} from "@/lib/db/schema";

const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

function getProviders() {
  const providers: NonNullable<NextAuthConfig["providers"]> = [];

  // Enabled during deploy once AUTH_GITHUB_ID + AUTH_GITHUB_SECRET are set.
  if (process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET) {
    providers.push(GitHub);
  }

  return providers;
}

export const authConfig = {
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  providers: getProviders(),
  session: {
    strategy: "database",
    maxAge: SESSION_MAX_AGE_SECONDS,
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
      }
      return session;
    },
  },
  trustHost: true,
} satisfies NextAuthConfig;

export const SESSION_MAX_AGE = SESSION_MAX_AGE_SECONDS;
