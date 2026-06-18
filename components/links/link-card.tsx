"use client";

import { useState, useTransition } from "react";
import type { ClientLinkListItem } from "@/lib/types/links";
import {
  formatDisplayUrl,
  formatLinkDate,
  getLinkTitle,
} from "@/lib/utils/links";
import { Button } from "@/components/ui/button";
import { LinkEditForm } from "@/components/links/link-edit-form";
import { TagBadges } from "@/components/links/tag-input";

type LinkCardProps = {
  link: ClientLinkListItem;
  onDelete: (id: string) => void;
};

export function LinkCard({ link, onDelete }: LinkCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, startDeleteTransition] = useTransition();

  if (isEditing) {
    return (
      <article className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
        <LinkEditForm link={link} onCancel={() => setIsEditing(false)} />
      </article>
    );
  }

  const displayTitle = getLinkTitle(link.title, link.url);

  return (
    <article className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-medium text-zinc-900">
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
            >
              {displayTitle}
            </a>
          </h3>
          <p className="mt-1 truncate text-sm text-zinc-500">
            {formatDisplayUrl(link.url)}
          </p>
          {link.description ? (
            <p className="mt-3 line-clamp-3 text-sm text-zinc-700">
              {link.description}
            </p>
          ) : null}
          <TagBadges tags={link.tags} className="mt-3" />
          <p className="mt-3 text-xs text-zinc-400">
            Saved {formatLinkDate(link.createdAt)}
          </p>
        </div>

        <div className="flex shrink-0 gap-1">
          <Button
            type="button"
            variant="ghost"
            onClick={() => setIsEditing(true)}
            aria-label={`Edit ${displayTitle}`}
          >
            Edit
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              startDeleteTransition(() => {
                onDelete(link.id);
              });
            }}
            isLoading={isDeleting}
            aria-label={`Delete ${displayTitle}`}
            className="text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            Delete
          </Button>
        </div>
      </div>
    </article>
  );
}
