import "server-only";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

// Single connection for the Node.js server runtime (migrations use drizzle-kit directly).
const client = postgres(connectionString, { max: 10 });

export const db = drizzle(client, { schema });
