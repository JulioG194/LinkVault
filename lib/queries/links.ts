import "server-only";

import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { buildSearchVectorSql } from "@/lib/db/search-vector";
import { linkTags, links, tags } from "@/lib/db/schema";
import {
  deleteOrphanTagsForUser,
  getTagsByLinkIds,
  syncLinkTags,
} from "@/lib/queries/tags";
import type { LinkListItemWithTags } from "@/lib/types/links";
import {
  buildPaginationMeta,
  type LinkSearchParams,
  type PaginatedResult,
} from "@/lib/validations/search";
import type { CreateLinkInput, UpdateLinkInput } from "@/lib/validations/links";

const linkListColumns = {
  id: links.id,
  url: links.url,
  title: links.title,
  description: links.description,
  createdAt: links.createdAt,
  updatedAt: links.updatedAt,
};

async function attachTags(
  rows: Omit<LinkListItemWithTags, "tags">[],
): Promise<LinkListItemWithTags[]> {
  const tagsByLinkId = await getTagsByLinkIds(rows.map((row) => row.id));

  return rows.map((row) => ({
    ...row,
    tags: tagsByLinkId.get(row.id) ?? [],
  }));
}

function buildTagFilterSubquery(userId: string, tagNames: string[]) {
  return db
    .select({ linkId: linkTags.linkId })
    .from(linkTags)
    .innerJoin(tags, eq(linkTags.tagId, tags.id))
    .where(and(eq(tags.userId, userId), inArray(tags.name, tagNames)))
    .groupBy(linkTags.linkId)
    .having(sql`count(distinct ${tags.name}) = ${tagNames.length}`);
}

export async function searchLinks(
  userId: string,
  params: LinkSearchParams,
): Promise<PaginatedResult<LinkListItemWithTags>> {
  const { page, pageSize, q, tags: tagFilter } = params;
  const offset = (page - 1) * pageSize;

  const conditions = [eq(links.userId, userId)];

  if (q) {
    conditions.push(
      sql`${links.searchVector} @@ plainto_tsquery('english', ${q})`,
    );
  }

  if (tagFilter && tagFilter.length > 0) {
    conditions.push(inArray(links.id, buildTagFilterSubquery(userId, tagFilter)));
  }

  const whereClause = and(...conditions);

  const [countRow] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(links)
    .where(whereClause);

  const total = countRow?.total ?? 0;

  const rows = await db
    .select(linkListColumns)
    .from(links)
    .where(whereClause)
    .orderBy(desc(links.createdAt))
    .limit(pageSize)
    .offset(offset);

  const items = await attachTags(rows);

  return {
    items,
    ...buildPaginationMeta(total, page, pageSize),
  };
}

export async function getLinkByIdForUser(
  linkId: string,
  userId: string,
): Promise<LinkListItemWithTags | null> {
  const [link] = await db
    .select(linkListColumns)
    .from(links)
    .where(and(eq(links.id, linkId), eq(links.userId, userId)))
    .limit(1);

  if (!link) {
    return null;
  }

  const [withTags] = await attachTags([link]);
  return withTags;
}

export async function createLink(
  userId: string,
  input: CreateLinkInput,
): Promise<LinkListItemWithTags> {
  const title = input.title ?? null;
  const description = input.description ?? null;

  const [link] = await db
    .insert(links)
    .values({
      userId,
      url: input.url,
      title,
      description,
      searchVector: buildSearchVectorSql(title, description, input.url),
    })
    .returning(linkListColumns);

  const linkTagNames = await syncLinkTags(userId, link.id, input.tags);
  await deleteOrphanTagsForUser(userId);

  return { ...link, tags: linkTagNames };
}

export async function updateLink(
  userId: string,
  input: UpdateLinkInput,
): Promise<LinkListItemWithTags | null> {
  const title = input.title ?? null;
  const description = input.description ?? null;

  const [link] = await db
    .update(links)
    .set({
      url: input.url,
      title,
      description,
      searchVector: buildSearchVectorSql(title, description, input.url),
    })
    .where(and(eq(links.id, input.id), eq(links.userId, userId)))
    .returning(linkListColumns);

  if (!link) {
    return null;
  }

  const linkTagNames = await syncLinkTags(userId, link.id, input.tags);
  await deleteOrphanTagsForUser(userId);

  return { ...link, tags: linkTagNames };
}

export async function deleteLink(
  linkId: string,
  userId: string,
): Promise<boolean> {
  const deleted = await db
    .delete(links)
    .where(and(eq(links.id, linkId), eq(links.userId, userId)))
    .returning({ id: links.id });

  if (deleted.length > 0) {
    await deleteOrphanTagsForUser(userId);
    return true;
  }

  return false;
}
