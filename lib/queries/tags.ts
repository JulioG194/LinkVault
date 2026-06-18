import "server-only";

import { and, asc, count, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { linkTags, tags } from "@/lib/db/schema";

import type { UserTag } from "@/lib/types/tags";

export type { UserTag };

export async function listTagsForUser(userId: string): Promise<UserTag[]> {
  const rows = await db
    .select({
      name: tags.name,
      linkCount: count(linkTags.linkId),
    })
    .from(tags)
    .leftJoin(linkTags, eq(linkTags.tagId, tags.id))
    .where(eq(tags.userId, userId))
    .groupBy(tags.id, tags.name)
    .orderBy(asc(tags.name));

  return rows.map((row) => ({
    name: row.name,
    linkCount: Number(row.linkCount),
  }));
}

export async function getTagsByLinkIds(
  linkIds: string[],
): Promise<Map<string, string[]>> {
  if (linkIds.length === 0) {
    return new Map();
  }

  const rows = await db
    .select({
      linkId: linkTags.linkId,
      name: tags.name,
    })
    .from(linkTags)
    .innerJoin(tags, eq(linkTags.tagId, tags.id))
    .where(inArray(linkTags.linkId, linkIds))
    .orderBy(asc(tags.name));

  const map = new Map<string, string[]>();
  for (const row of rows) {
    const existing = map.get(row.linkId) ?? [];
    existing.push(row.name);
    map.set(row.linkId, existing);
  }

  return map;
}

export async function syncLinkTags(
  userId: string,
  linkId: string,
  tagNames: string[],
): Promise<string[]> {
  return db.transaction(async (tx) => {
    await tx.delete(linkTags).where(eq(linkTags.linkId, linkId));

    if (tagNames.length === 0) {
      return [];
    }

    await tx
      .insert(tags)
      .values(tagNames.map((name) => ({ userId, name })))
      .onConflictDoNothing({
        target: [tags.userId, tags.name],
      });

    const tagRows = await tx
      .select({ id: tags.id, name: tags.name })
      .from(tags)
      .where(and(eq(tags.userId, userId), inArray(tags.name, tagNames)));

    if (tagRows.length > 0) {
      await tx.insert(linkTags).values(
        tagRows.map((tag) => ({
          linkId,
          tagId: tag.id,
        })),
      );
    }

    return tagRows.map((tag) => tag.name).sort();
  });
}

export async function deleteOrphanTagsForUser(userId: string): Promise<void> {
  await db.delete(tags).where(
    and(
      eq(tags.userId, userId),
      sql`not exists (
        select 1 from link_tags
        where link_tags.tag_id = ${tags.id}
      )`,
    ),
  );
}
