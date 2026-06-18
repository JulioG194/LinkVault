"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  deleteCollectionAction,
  updateCollectionAction,
} from "@/lib/actions/collections";
import type { ClientCollectionDetail } from "@/lib/types/collections";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CopyShareUrl } from "@/components/collections/copy-share-url";

type CollectionSettingsFormProps = {
  collection: ClientCollectionDetail;
  shareUrl: string | null;
};

export function CollectionSettingsForm({
  collection,
  shareUrl,
}: CollectionSettingsFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isSaving, startSaveTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFieldErrors({});

    const formData = new FormData(event.currentTarget);
    formData.set("id", collection.id);

    startSaveTransition(async () => {
      const result = await updateCollectionAction(formData);

      if (!result.success) {
        setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      router.refresh();
    });
  }

  function handleDelete() {
    if (
      !window.confirm(
        "Delete this collection? The links themselves will not be deleted.",
      )
    ) {
      return;
    }

    setError(null);

    startDeleteTransition(async () => {
      const result = await deleteCollectionAction(collection.id);

      if (!result.success) {
        setError(result.error);
        return;
      }

      router.push("/collections");
      router.refresh();
    });
  }

  return (
    <section className="space-y-6 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold text-zinc-900">Settings</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Update details and visibility for this collection.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            name="name"
            type="text"
            defaultValue={collection.name}
            required
            aria-invalid={Boolean(fieldErrors.name)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            name="description"
            rows={3}
            defaultValue={collection.description ?? ""}
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-zinc-700">
          <input
            type="checkbox"
            name="isPublic"
            defaultChecked={collection.isPublic}
            className="size-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-500"
          />
          Public collection (shareable via link)
        </label>

        {collection.isPublic && shareUrl ? (
          <div className="space-y-2">
            <Label>Share URL</Label>
            <CopyShareUrl url={shareUrl} />
          </div>
        ) : null}

        {error ? (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <Button type="submit" isLoading={isSaving}>
            Save changes
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={handleDelete}
            isLoading={isDeleting}
            className="text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            Delete collection
          </Button>
        </div>
      </form>
    </section>
  );
}
