"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  addLinkToCollectionAction,
  removeLinkFromCollectionAction,
} from "@/lib/actions/collections";
import type { ClientCollectionDetail } from "@/lib/types/collections";
import { getLinkTitle } from "@/lib/utils/links";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { TagBadges } from "@/components/links/tag-input";

type CollectionLinksManagerProps = {
  collection: ClientCollectionDetail;
  availableLinks: Array<{ id: string; title: string | null; url: string }>;
};

export function CollectionLinksManager({
  collection,
  availableLinks,
}: CollectionLinksManagerProps) {
  const router = useRouter();
  const [selectedLinkId, setSelectedLinkId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [removingLinkId, setRemovingLinkId] = useState<string | null>(null);
  const [isAdding, startAddTransition] = useTransition();
  const [, startRemoveTransition] = useTransition();

  function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedLinkId) {
      return;
    }

    setError(null);

    startAddTransition(async () => {
      const result = await addLinkToCollectionAction(
        collection.id,
        selectedLinkId,
      );

      if (!result.success) {
        setError(result.error);
        return;
      }

      setSelectedLinkId("");
      router.refresh();
    });
  }

  function handleRemove(linkId: string) {
    setError(null);
    setRemovingLinkId(linkId);

    startRemoveTransition(async () => {
      const result = await removeLinkFromCollectionAction(collection.id, linkId);

      if (!result.success) {
        setError(result.error);
      } else {
        router.refresh();
      }

      setRemovingLinkId(null);
    });
  }

  return (
    <section className="space-y-6 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold text-zinc-900">Links</h2>
        <p className="mt-1 text-sm text-zinc-600">
          {collection.links.length}{" "}
          {collection.links.length === 1 ? "link" : "links"} in this collection.
        </p>
      </div>

      {availableLinks.length > 0 ? (
        <form onSubmit={handleAdd} className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-2">
            <Label htmlFor="add-link">Add a saved link</Label>
            <select
              id="add-link"
              value={selectedLinkId}
              onChange={(event) => setSelectedLinkId(event.target.value)}
              className="block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm focus-visible:border-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500/20"
            >
              <option value="">Select a link…</option>
              {availableLinks.map((link) => (
                <option key={link.id} value={link.id}>
                  {getLinkTitle(link.title, link.url)}
                </option>
              ))}
            </select>
          </div>
          <Button type="submit" isLoading={isAdding} disabled={!selectedLinkId}>
            Add link
          </Button>
        </form>
      ) : (
        <p className="text-sm text-zinc-600">
          All of your saved links are already in this collection.
        </p>
      )}

      {error ? (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}

      {collection.links.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-300 px-6 py-10 text-center">
          <p className="text-sm text-zinc-600">
            No links yet. Add one from your saved links above.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {collection.links.map((link) => {
            const title = getLinkTitle(link.title, link.url);

            return (
              <li
                key={link.id}
                className="flex items-start justify-between gap-4 rounded-md border border-zinc-200 px-4 py-3"
              >
                <div className="min-w-0">
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-zinc-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
                  >
                    {title}
                  </a>
                  <TagBadges tags={link.tags} className="mt-2" />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => handleRemove(link.id)}
                  isLoading={removingLinkId === link.id}
                  className="shrink-0 text-red-600 hover:bg-red-50 hover:text-red-700"
                >
                  Remove
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
