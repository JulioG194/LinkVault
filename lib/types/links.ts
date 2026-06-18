import type { links } from "@/lib/db/schema";

export type Link = typeof links.$inferSelect;

export type LinkListItem = Pick<
  Link,
  "id" | "url" | "title" | "description" | "createdAt" | "updatedAt"
>;

export type LinkListItemWithTags = LinkListItem & {
  tags: string[];
};

/** Dates are ISO strings after crossing the server/client boundary. */
export type ClientLinkListItem = Omit<
  LinkListItemWithTags,
  "createdAt" | "updatedAt"
> & {
  createdAt: string;
  updatedAt: string;
};

export function toClientLink(link: LinkListItemWithTags): ClientLinkListItem {
  return {
    ...link,
    createdAt: link.createdAt.toISOString(),
    updatedAt: link.updatedAt.toISOString(),
  };
}
