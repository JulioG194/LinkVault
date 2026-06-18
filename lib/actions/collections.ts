"use server";

import { revalidateCollectionCache } from "@/lib/cache/collections";
import {
  actionError,
  actionSuccess,
  type ActionResult,
} from "@/lib/actions/types";
import { requireUserId } from "@/lib/auth/require-user";
import {
  addLinkToCollection,
  createCollection,
  deleteCollection,
  removeLinkFromCollection,
  updateCollection,
} from "@/lib/queries/collections";
import {
  toClientCollection,
  toClientCollectionDetail,
  type ClientCollectionDetail,
  type ClientCollectionListItem,
} from "@/lib/types/collections";
import {
  collectionLinkActionSchema,
  createCollectionSchema,
  updateCollectionSchema,
} from "@/lib/validations/collections";

export async function createCollectionAction(
  formData: FormData,
): Promise<ActionResult<ClientCollectionListItem>> {
  const userId = await requireUserId();
  if (!userId) {
    return actionError("You must be signed in.");
  }

  const parsed = createCollectionSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    isPublic: formData.get("isPublic"),
  });

  if (!parsed.success) {
    return actionError(
      "Fix the errors below.",
      parsed.error.flatten().fieldErrors,
    );
  }

  const collection = await createCollection(userId, parsed.data);
  revalidateCollectionCache(collection.slug, { collectionId: collection.id });

  return actionSuccess(toClientCollection(collection));
}

export async function updateCollectionAction(
  formData: FormData,
): Promise<ActionResult<ClientCollectionDetail>> {
  const userId = await requireUserId();
  if (!userId) {
    return actionError("You must be signed in.");
  }

  const parsed = updateCollectionSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    isPublic: formData.get("isPublic"),
  });

  if (!parsed.success) {
    return actionError(
      "Fix the errors below.",
      parsed.error.flatten().fieldErrors,
    );
  }

  const result = await updateCollection(userId, parsed.data);
  if (!result) {
    return actionError("Collection not found.");
  }

  revalidateCollectionCache(result.collection.slug, {
    previousSlug: result.previousSlug,
    collectionId: result.collection.id,
  });

  return actionSuccess(toClientCollectionDetail(result.collection));
}

export async function deleteCollectionAction(
  collectionId: string,
): Promise<ActionResult> {
  const userId = await requireUserId();
  if (!userId) {
    return actionError("You must be signed in.");
  }

  const deleted = await deleteCollection(collectionId, userId);
  if (!deleted) {
    return actionError("Collection not found.");
  }

  revalidateCollectionCache(deleted.slug, { collectionId });
  return actionSuccess();
}

export async function addLinkToCollectionAction(
  collectionId: string,
  linkId: string,
): Promise<ActionResult<ClientCollectionDetail>> {
  const userId = await requireUserId();
  if (!userId) {
    return actionError("You must be signed in.");
  }

  const parsed = collectionLinkActionSchema.safeParse({ collectionId, linkId });
  if (!parsed.success) {
    return actionError("Invalid request.");
  }

  const collection = await addLinkToCollection(
    userId,
    parsed.data.collectionId,
    parsed.data.linkId,
  );

  if (!collection) {
    return actionError("Collection or link not found.");
  }

  revalidateCollectionCache(collection.slug, {
    collectionId: collection.id,
  });

  return actionSuccess(toClientCollectionDetail(collection));
}

export async function removeLinkFromCollectionAction(
  collectionId: string,
  linkId: string,
): Promise<ActionResult<ClientCollectionDetail>> {
  const userId = await requireUserId();
  if (!userId) {
    return actionError("You must be signed in.");
  }

  const parsed = collectionLinkActionSchema.safeParse({ collectionId, linkId });
  if (!parsed.success) {
    return actionError("Invalid request.");
  }

  const collection = await removeLinkFromCollection(
    userId,
    parsed.data.collectionId,
    parsed.data.linkId,
  );

  if (!collection) {
    return actionError("Collection not found.");
  }

  revalidateCollectionCache(collection.slug, {
    collectionId: collection.id,
  });

  return actionSuccess(toClientCollectionDetail(collection));
}
