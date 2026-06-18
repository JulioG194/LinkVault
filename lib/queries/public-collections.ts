import "server-only";

import { unstable_cache } from "next/cache";
import { getPublicCollectionBySlug } from "@/lib/queries/collections";
import type { PublicCollection } from "@/lib/types/collections";
import { publicCollectionCacheTag } from "@/lib/cache/collections";

export async function getCachedPublicCollection(
  slug: string,
): Promise<PublicCollection | null> {
  return unstable_cache(
    async () => getPublicCollectionBySlug(slug),
    ["public-collection", slug],
    {
      tags: [publicCollectionCacheTag(slug)],
      revalidate: 3600,
    },
  )();
}
