import "server-only";

import { and, asc, count, desc, eq, ne, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { collectionLinks, collections, links } from "@/lib/db/schema";
import { getTagsByLinkIds } from "@/lib/queries/tags";
import type {
  CollectionDetail,
  CollectionListItem,
  PublicCollection,
} from "@/lib/types/collections";
import type {
  CreateCollectionInput,
  UpdateCollectionInput,
} from "@/lib/validations/collections";
import { slugify } from "@/lib/utils/slug";

const collectionColumns = {
  id: collections.id,
  name: collections.name,
  slug: collections.slug,
  description: collections.description,
  isPublic: collections.isPublic,
  createdAt: collections.createdAt,
  updatedAt: collections.updatedAt,
};

async function generateUniqueSlug(
  name: string,
  excludeCollectionId?: string,
): Promise<string> {
  const baseSlug = slugify(name);
  let candidate = baseSlug;
  let suffix = 2;

  while (await slugExists(candidate, excludeCollectionId)) {
    const suffixText = `-${suffix}`;
    candidate = `${baseSlug.slice(0, Math.max(1, 60 - suffixText.length))}${suffixText}`;
    suffix += 1;
  }

  return candidate;
}

async function slugExists(
  slug: string,
  excludeCollectionId?: string,
): Promise<boolean> {
  const conditions = [eq(collections.slug, slug)];
  if (excludeCollectionId) {
    conditions.push(ne(collections.id, excludeCollectionId));
  }

  const [row] = await db
    .select({ id: collections.id })
    .from(collections)
    .where(and(...conditions))
    .limit(1);

  return Boolean(row);
}

async function getCollectionLinks(
  collectionId: string,
): Promise<CollectionDetail["links"]> {
  const rows = await db
    .select({
      id: links.id,
      url: links.url,
      title: links.title,
      description: links.description,
      position: collectionLinks.position,
    })
    .from(collectionLinks)
    .innerJoin(links, eq(collectionLinks.linkId, links.id))
    .where(eq(collectionLinks.collectionId, collectionId))
    .orderBy(asc(collectionLinks.position), desc(links.createdAt));

  const tagsByLinkId = await getTagsByLinkIds(rows.map((row) => row.id));

  return rows.map((row) => ({
    ...row,
    tags: tagsByLinkId.get(row.id) ?? [],
  }));
}

export async function listCollectionsForUser(
  userId: string,
): Promise<CollectionListItem[]> {
  const rows = await db
    .select({
      ...collectionColumns,
      linkCount: count(collectionLinks.linkId),
    })
    .from(collections)
    .leftJoin(collectionLinks, eq(collectionLinks.collectionId, collections.id))
    .where(eq(collections.userId, userId))
    .groupBy(
      collections.id,
      collections.name,
      collections.slug,
      collections.description,
      collections.isPublic,
      collections.createdAt,
      collections.updatedAt,
    )
    .orderBy(desc(collections.updatedAt));

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    isPublic: row.isPublic,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    linkCount: Number(row.linkCount),
  }));
}

export async function getCollectionByIdForUser(
  collectionId: string,
  userId: string,
): Promise<CollectionDetail | null> {
  const [collection] = await db
    .select(collectionColumns)
    .from(collections)
    .where(and(eq(collections.id, collectionId), eq(collections.userId, userId)))
    .limit(1);

  if (!collection) {
    return null;
  }

  const collectionLinkRows = await getCollectionLinks(collection.id);

  return {
    ...collection,
    linkCount: collectionLinkRows.length,
    links: collectionLinkRows,
  };
}

export async function getPublicCollectionBySlug(
  slug: string,
): Promise<PublicCollection | null> {
  const [collection] = await db
    .select({
      name: collections.name,
      slug: collections.slug,
      description: collections.description,
    })
    .from(collections)
    .where(and(eq(collections.slug, slug), eq(collections.isPublic, true)))
    .limit(1);

  if (!collection) {
    return null;
  }

  const linkRows = await db
    .select({
      url: links.url,
      title: links.title,
      description: links.description,
      position: collectionLinks.position,
    })
    .from(collectionLinks)
    .innerJoin(links, eq(collectionLinks.linkId, links.id))
    .innerJoin(collections, eq(collectionLinks.collectionId, collections.id))
    .where(
      and(eq(collections.slug, slug), eq(collections.isPublic, true)),
    )
    .orderBy(asc(collectionLinks.position), desc(links.createdAt));

  return {
    ...collection,
    links: linkRows.map(({ url, title, description }) => ({
      url,
      title,
      description,
    })),
  };
}

export async function createCollection(
  userId: string,
  input: CreateCollectionInput,
): Promise<CollectionDetail> {
  const slug = await generateUniqueSlug(input.name);

  const [collection] = await db
    .insert(collections)
    .values({
      userId,
      name: input.name,
      slug,
      description: input.description ?? null,
      isPublic: input.isPublic,
    })
    .returning(collectionColumns);

  return {
    ...collection,
    linkCount: 0,
    links: [],
  };
}

export async function updateCollection(
  userId: string,
  input: UpdateCollectionInput,
): Promise<{ collection: CollectionDetail; previousSlug: string } | null> {
  const existing = await getCollectionByIdForUser(input.id, userId);
  if (!existing) {
    return null;
  }

  const previousSlug = existing.slug;
  const slug =
    slugify(input.name) === slugify(existing.name)
      ? existing.slug
      : await generateUniqueSlug(input.name, input.id);

  const [collection] = await db
    .update(collections)
    .set({
      name: input.name,
      slug,
      description: input.description ?? null,
      isPublic: input.isPublic,
    })
    .where(and(eq(collections.id, input.id), eq(collections.userId, userId)))
    .returning(collectionColumns);

  if (!collection) {
    return null;
  }

  const linksInCollection = await getCollectionLinks(collection.id);

  return {
    previousSlug,
    collection: {
      ...collection,
      linkCount: linksInCollection.length,
      links: linksInCollection,
    },
  };
}

export async function deleteCollection(
  collectionId: string,
  userId: string,
): Promise<{ slug: string } | null> {
  const [deleted] = await db
    .delete(collections)
    .where(and(eq(collections.id, collectionId), eq(collections.userId, userId)))
    .returning({ slug: collections.slug });

  return deleted ?? null;
}

export async function addLinkToCollection(
  userId: string,
  collectionId: string,
  linkId: string,
): Promise<CollectionDetail | null> {
  const collection = await getCollectionByIdForUser(collectionId, userId);
  if (!collection) {
    return null;
  }

  const [link] = await db
    .select({ id: links.id })
    .from(links)
    .where(and(eq(links.id, linkId), eq(links.userId, userId)))
    .limit(1);

  if (!link) {
    return null;
  }

  const alreadyAdded = collection.links.some((item) => item.id === linkId);
  if (alreadyAdded) {
    return collection;
  }

  const [positionRow] = await db
    .select({
      maxPosition: sql<number>`coalesce(max(${collectionLinks.position}), -1)`,
    })
    .from(collectionLinks)
    .where(eq(collectionLinks.collectionId, collectionId));

  const nextPosition = Number(positionRow?.maxPosition ?? -1) + 1;

  await db.insert(collectionLinks).values({
    collectionId,
    linkId,
    position: nextPosition,
  });

  return getCollectionByIdForUser(collectionId, userId);
}

export async function removeLinkFromCollection(
  userId: string,
  collectionId: string,
  linkId: string,
): Promise<CollectionDetail | null> {
  const collection = await getCollectionByIdForUser(collectionId, userId);
  if (!collection) {
    return null;
  }

  await db
    .delete(collectionLinks)
    .where(
      and(
        eq(collectionLinks.collectionId, collectionId),
        eq(collectionLinks.linkId, linkId),
      ),
    );

  return getCollectionByIdForUser(collectionId, userId);
}

export async function listAvailableLinksForCollection(
  userId: string,
  collectionId: string,
): Promise<Array<{ id: string; title: string | null; url: string }>> {
  const collection = await getCollectionByIdForUser(collectionId, userId);
  if (!collection) {
    return [];
  }

  const existingIds = new Set(collection.links.map((link) => link.id));

  const rows = await db
    .select({
      id: links.id,
      title: links.title,
      url: links.url,
    })
    .from(links)
    .where(eq(links.userId, userId))
    .orderBy(desc(links.createdAt));

  return rows.filter((row) => !existingIds.has(row.id));
}
