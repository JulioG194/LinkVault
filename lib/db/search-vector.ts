import { sql, type SQL } from "drizzle-orm";

export function buildSearchVectorSql(
  title: string | null,
  description: string | null,
  url: string,
): SQL {
  return sql`(
    setweight(to_tsvector('english', coalesce(${title}, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(${description}, '')), 'B') ||
    setweight(to_tsvector('english', ${url}), 'C')
  )`;
}
