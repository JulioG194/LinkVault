import { eq, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { buildSearchVectorSql } from "@/lib/db/search-vector";
import { links } from "@/lib/db/schema";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const client = postgres(connectionString, { max: 1 });
const db = drizzle(client);

async function backfillSearchVectors(): Promise<void> {
  const rows = await db
    .select({
      id: links.id,
      title: links.title,
      description: links.description,
      url: links.url,
    })
    .from(links)
    .where(isNull(links.searchVector));

  for (const row of rows) {
    await db
      .update(links)
      .set({
        searchVector: buildSearchVectorSql(
          row.title,
          row.description,
          row.url,
        ),
      })
      .where(eq(links.id, row.id));
  }

  console.log(`Backfilled search vectors for ${rows.length} link(s).`);
  await client.end();
}

backfillSearchVectors().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
