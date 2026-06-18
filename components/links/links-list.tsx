"use client";

import { useEffect, useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteLinkAction } from "@/lib/actions/links";
import type { ClientLinkListItem } from "@/lib/types/links";
import type { LinkSearchParams, PaginationMeta } from "@/lib/validations/search";
import { LinkCard } from "@/components/links/link-card";
import { Pagination } from "@/components/links/pagination";

type LinksListProps = {
  initialLinks: ClientLinkListItem[];
  pagination: PaginationMeta;
  filters: LinkSearchParams;
  hasActiveFilters: boolean;
};

type OptimisticAction = { type: "delete"; id: string };

function applyOptimisticAction(
  links: ClientLinkListItem[],
  action: OptimisticAction,
): ClientLinkListItem[] {
  if (action.type === "delete") {
    return links.filter((link) => link.id !== action.id);
  }

  return links;
}

export function LinksList({
  initialLinks,
  pagination,
  filters,
  hasActiveFilters,
}: LinksListProps) {
  const router = useRouter();
  const [links, setLinks] = useState(initialLinks);
  const [optimisticLinks, updateOptimistic] = useOptimistic(
    links,
    applyOptimisticAction,
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [, startDeleteTransition] = useTransition();

  useEffect(() => {
    setLinks(initialLinks);
  }, [initialLinks]);

  function handleDelete(id: string) {
    setDeleteError(null);

    startDeleteTransition(async () => {
      updateOptimistic({ type: "delete", id });

      const result = await deleteLinkAction(id);
      if (!result.success) {
        setDeleteError(result.error);
        return;
      }

      setLinks((current) => current.filter((link) => link.id !== id));
      router.refresh();
    });
  }

  const emptyMessage = hasActiveFilters
    ? "No links match your search or filters."
    : "No links on this page.";

  return (
    <section aria-labelledby="links-heading">
      <div className="mb-4 flex items-center justify-between">
        <h2 id="links-heading" className="text-lg font-semibold text-zinc-900">
          Saved links
        </h2>
        <span className="text-sm text-zinc-500">
          {pagination.total} {pagination.total === 1 ? "link" : "links"}
        </span>
      </div>

      {deleteError ? (
        <p
          className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
          role="alert"
        >
          {deleteError}
        </p>
      ) : null}

      {optimisticLinks.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-12 text-center">
          <p className="text-sm text-zinc-600">{emptyMessage}</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {optimisticLinks.map((link) => (
            <li key={link.id}>
              <LinkCard link={link} onDelete={handleDelete} />
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6">
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          filters={filters}
        />
      </div>
    </section>
  );
}
