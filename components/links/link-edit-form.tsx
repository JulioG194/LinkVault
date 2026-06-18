"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateLinkAction } from "@/lib/actions/links";
import type { ClientLinkListItem } from "@/lib/types/links";
import { formatTagsForInput } from "@/lib/utils/tags";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { TagInput } from "@/components/links/tag-input";

type LinkEditFormProps = {
  link: ClientLinkListItem;
  onCancel: () => void;
};

export function LinkEditForm({ link, onCancel }: LinkEditFormProps) {
  const router = useRouter();
  const [tags, setTags] = useState(formatTagsForInput(link.tags));
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFieldErrors({});

    const formData = new FormData(event.currentTarget);
    formData.set("id", link.id);
    formData.set("tags", tags);

    startTransition(async () => {
      const result = await updateLinkAction(formData);

      if (!result.success) {
        setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      router.refresh();
      onCancel();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor={`edit-url-${link.id}`}>URL</Label>
        <Input
          id={`edit-url-${link.id}`}
          name="url"
          type="url"
          defaultValue={link.url}
          required
          aria-invalid={Boolean(fieldErrors.url)}
        />
        {fieldErrors.url ? (
          <p className="text-sm text-red-600" role="alert">
            {fieldErrors.url[0]}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`edit-title-${link.id}`}>Title</Label>
        <Input
          id={`edit-title-${link.id}`}
          name="title"
          type="text"
          defaultValue={link.title ?? ""}
          aria-invalid={Boolean(fieldErrors.title)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor={`edit-description-${link.id}`}>Description</Label>
        <Textarea
          id={`edit-description-${link.id}`}
          name="description"
          rows={3}
          defaultValue={link.description ?? ""}
          aria-invalid={Boolean(fieldErrors.description)}
        />
      </div>

      <TagInput
        id={`edit-tags-${link.id}`}
        value={tags}
        onChange={setTags}
        error={fieldErrors.tags?.[0]}
      />

      {error ? (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex gap-2">
        <Button type="submit" isLoading={isPending}>
          Save changes
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
