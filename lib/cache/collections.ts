import { revalidatePath, revalidateTag } from "next/cache";

export function publicCollectionCacheTag(slug: string): string {
  return `collection:${slug}`;
}

type RevalidateCollectionOptions = {
  previousSlug?: string;
  collectionId?: string;
};

export function revalidateCollectionCache(
  slug: string,
  options?: RevalidateCollectionOptions,
): void {
  revalidateTag(publicCollectionCacheTag(slug), "max");
  revalidatePath(`/c/${slug}`);

  if (options?.previousSlug && options.previousSlug !== slug) {
    revalidateTag(publicCollectionCacheTag(options.previousSlug), "max");
    revalidatePath(`/c/${options.previousSlug}`);
  }

  revalidatePath("/collections");

  if (options?.collectionId) {
    revalidatePath(`/collections/${options.collectionId}`);
  }
}
