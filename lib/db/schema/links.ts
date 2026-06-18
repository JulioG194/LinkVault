import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { tsvector } from "@/lib/db/custom-types";
import { users } from "./auth";

export const links = pgTable(
  "links",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    title: text("title"),
    description: text("description"),
    searchVector: tsvector("search_vector"),
    createdAt: timestamp("created_at", { mode: "date", withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date", withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("links_user_id_created_at_idx").on(table.userId, table.createdAt),
    index("links_search_vector_gin_idx").using("gin", table.searchVector),
  ],
);
