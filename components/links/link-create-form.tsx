"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createLinkAction, fetchMetadataAction } from "@/lib/actions/links";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { TagInput } from "@/components/links/tag-input";

export function LinkCreateForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isFetchingMetadata, setIsFetchingMetadata] = useState(false);
  const [metadataMessage, setMetadataMessage] = useState<string | null>(null);
  const [isSubmitting, startSubmitTransition] = useTransition();
  const lastFetchedUrl = useRef<string | null>(null);

  const fetchMetadata = useCallback(async (value: string) => {
    const trimmed = value.trim();
    if (!trimmed || trimmed === lastFetchedUrl.current) {
      return;
    }

    setIsFetchingMetadata(true);
    setMetadataMessage(null);

    const result = await fetchMetadataAction(trimmed);
    setIsFetchingMetadata(false);

    if (!result.success) {
      setMetadataMessage(result.error);
      return;
    }

    lastFetchedUrl.current = trimmed;
    if (result.data.title) {
      setTitle(result.data.title);
    }
    if (result.data.description) {
      setDescription(result.data.description);
    }
    setMetadataMessage("Metadata loaded — review before saving.");
  }, []);

  useEffect(() => {
    const trimmed = url.trim();
    if (!trimmed || !trimmed.startsWith("http")) {
      return;
    }

    const timeout = window.setTimeout(() => {
      void fetchMetadata(trimmed);
    }, 700);

    return () => window.clearTimeout(timeout);
  }, [url, fetchMetadata]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFieldErrors({});

    const formData = new FormData(event.currentTarget);

    startSubmitTransition(async () => {
      const result = await createLinkAction(formData);

      if (!result.success) {
        setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      formRef.current?.reset();
      setUrl("");
      setTitle("");
      setDescription("");
      setTags("");
      setMetadataMessage(null);
      lastFetchedUrl.current = null;
      router.refresh();
    });
  }

  return (
    <section
      aria-labelledby="add-link-heading"
      className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm"
    >
      <h2 id="add-link-heading" className="text-lg font-semibold text-zinc-900">
        Add a link
      </h2>
      <p className="mt-1 text-sm text-zinc-600">
        Paste a URL to fetch the page title and description automatically.
      </p>

      <form ref={formRef} onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="url">URL</Label>
          <Input
            id="url"
            name="url"
            type="url"
            inputMode="url"
            placeholder="https://example.com/article"
            required
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            aria-invalid={Boolean(fieldErrors.url)}
            aria-describedby={fieldErrors.url ? "url-error" : "url-hint"}
          />
          <p id="url-hint" className="text-xs text-zinc-500">
            {isFetchingMetadata
              ? "Fetching metadata…"
              : "Title and description fill in after you paste a URL."}
          </p>
          {fieldErrors.url ? (
            <p id="url-error" className="text-sm text-red-600" role="alert">
              {fieldErrors.url[0]}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            name="title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Page title"
            aria-invalid={Boolean(fieldErrors.title)}
          />
          {fieldErrors.title ? (
            <p className="text-sm text-red-600" role="alert">
              {fieldErrors.title[0]}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            name="description"
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Optional description"
            aria-invalid={Boolean(fieldErrors.description)}
          />
          {fieldErrors.description ? (
            <p className="text-sm text-red-600" role="alert">
              {fieldErrors.description[0]}
            </p>
          ) : null}
        </div>

        <TagInput
          id="tags"
          value={tags}
          onChange={setTags}
          error={fieldErrors.tags?.[0]}
        />

        {metadataMessage ? (
          <p
            className={`text-sm ${metadataMessage.includes("loaded") ? "text-zinc-600" : "text-amber-700"}`}
            role="status"
          >
            {metadataMessage}
          </p>
        ) : null}

        {error ? (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {error}
          </p>
        ) : null}

        <Button type="submit" isLoading={isSubmitting}>
          Save link
        </Button>
      </form>
    </section>
  );
}
