import type { collections } from "@/lib/db/schema";

export type Collection = typeof collections.$inferSelect;

export type CollectionListItem = Pick<
  Collection,
  "id" | "name" | "slug" | "description" | "isPublic" | "createdAt" | "updatedAt"
> & {
  linkCount: number;
};

export type CollectionLinkItem = {
  id: string;
  url: string;
  title: string | null;
  description: string | null;
  position: number;
  tags: string[];
};

export type CollectionDetail = CollectionListItem & {
  links: CollectionLinkItem[];
};

export type PublicCollection = {
  name: string;
  slug: string;
  description: string | null;
  links: Array<{
    url: string;
    title: string | null;
    description: string | null;
  }>;
};

export type ClientCollectionListItem = Omit<
  CollectionListItem,
  "createdAt" | "updatedAt"
> & {
  createdAt: string;
  updatedAt: string;
};

export type ClientCollectionDetail = Omit<
  CollectionDetail,
  "createdAt" | "updatedAt"
> & {
  createdAt: string;
  updatedAt: string;
};

export function toClientCollection(
  collection: CollectionListItem,
): ClientCollectionListItem {
  return {
    ...collection,
    createdAt: collection.createdAt.toISOString(),
    updatedAt: collection.updatedAt.toISOString(),
  };
}

export function toClientCollectionDetail(
  collection: CollectionDetail,
): ClientCollectionDetail {
  return {
    ...collection,
    createdAt: collection.createdAt.toISOString(),
    updatedAt: collection.updatedAt.toISOString(),
  };
}
