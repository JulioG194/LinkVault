"use server";

import { revalidatePath } from "next/cache";
import {
  actionError,
  actionSuccess,
  type ActionResult,
} from "@/lib/actions/types";
import { requireUserId } from "@/lib/auth/require-user";
import { fetchUrlMetadata } from "@/lib/metadata/fetch-url-metadata";
import {
  createLink,
  deleteLink,
  updateLink,
} from "@/lib/queries/links";
import {
  checkMetadataRateLimit,
  getMetadataRateLimitMessage,
} from "@/lib/rate-limit/metadata";
import { toClientLink, type ClientLinkListItem } from "@/lib/types/links";
import {
  createLinkSchema,
  deleteLinkSchema,
  fetchMetadataSchema,
  updateLinkSchema,
  type LinkMetadata,
} from "@/lib/validations/links";

function revalidateLinksPage(): void {
  revalidatePath("/");
}

export async function createLinkAction(
  formData: FormData,
): Promise<ActionResult<ClientLinkListItem>> {
  const userId = await requireUserId();
  if (!userId) {
    return actionError("You must be signed in.");
  }

  const parsed = createLinkSchema.safeParse({
    url: formData.get("url"),
    title: formData.get("title") ?? "",
    description: formData.get("description") ?? "",
    tags: formData.get("tags") ?? "",
  });

  if (!parsed.success) {
    return actionError(
      "Fix the errors below.",
      parsed.error.flatten().fieldErrors,
    );
  }

  const link = await createLink(userId, parsed.data);
  revalidateLinksPage();
  return actionSuccess(toClientLink(link));
}

export async function updateLinkAction(
  formData: FormData,
): Promise<ActionResult<ClientLinkListItem>> {
  const userId = await requireUserId();
  if (!userId) {
    return actionError("You must be signed in.");
  }

  const parsed = updateLinkSchema.safeParse({
    id: formData.get("id"),
    url: formData.get("url"),
    title: formData.get("title") ?? "",
    description: formData.get("description") ?? "",
    tags: formData.get("tags") ?? "",
  });

  if (!parsed.success) {
    return actionError(
      "Fix the errors below.",
      parsed.error.flatten().fieldErrors,
    );
  }

  const link = await updateLink(userId, parsed.data);
  if (!link) {
    return actionError("Link not found.");
  }

  revalidateLinksPage();
  return actionSuccess(toClientLink(link));
}

export async function deleteLinkAction(
  linkId: string,
): Promise<ActionResult> {
  const userId = await requireUserId();
  if (!userId) {
    return actionError("You must be signed in.");
  }

  const parsed = deleteLinkSchema.safeParse({ id: linkId });
  if (!parsed.success) {
    return actionError("Invalid link id.");
  }

  const deleted = await deleteLink(parsed.data.id, userId);
  if (!deleted) {
    return actionError("Link not found.");
  }

  revalidateLinksPage();
  return actionSuccess();
}

export async function fetchMetadataAction(
  url: string,
): Promise<ActionResult<LinkMetadata>> {
  const userId = await requireUserId();
  if (!userId) {
    return actionError("You must be signed in.");
  }

  if (!checkMetadataRateLimit(userId)) {
    return actionError(getMetadataRateLimitMessage());
  }

  const parsed = fetchMetadataSchema.safeParse({ url });
  if (!parsed.success) {
    return actionError(
      "Enter a valid URL.",
      parsed.error.flatten().fieldErrors,
    );
  }

  const result = await fetchUrlMetadata(parsed.data.url);
  if (!result.ok) {
    return actionError(result.error);
  }

  return actionSuccess(result.data);
}
