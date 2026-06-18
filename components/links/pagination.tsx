import Link from "next/link";
import type { LinkSearchParams } from "@/lib/validations/search";
import { buildLinksListUrl } from "@/lib/utils/search-params";
import { cn } from "@/lib/utils/cn";

type PaginationProps = {
  page: number;
  totalPages: number;
  filters: Pick<LinkSearchParams, "q" | "tags" | "pageSize">;
  total: number;
};

export function Pagination({
  page,
  totalPages,
  filters,
  total,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const prevUrl =
    page > 1
      ? buildLinksListUrl({ ...filters, page: page - 1 })
      : undefined;
  const nextUrl =
    page < totalPages
      ? buildLinksListUrl({ ...filters, page: page + 1 })
      : undefined;

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-between gap-4 border-t border-zinc-200 pt-4"
    >
      <p className="text-sm text-zinc-600">
        Page {page} of {totalPages} · {total} {total === 1 ? "link" : "links"}
      </p>
      <div className="flex gap-2">
        {prevUrl ? (
          <Link
            href={prevUrl}
            className={paginationLinkClassName()}
            aria-label="Previous page"
          >
            Previous
          </Link>
        ) : (
          <span className={paginationLinkClassName(true)} aria-disabled="true">
            Previous
          </span>
        )}
        {nextUrl ? (
          <Link
            href={nextUrl}
            className={paginationLinkClassName()}
            aria-label="Next page"
          >
            Next
          </Link>
        ) : (
          <span className={paginationLinkClassName(true)} aria-disabled="true">
            Next
          </span>
        )}
      </div>
    </nav>
  );
}

function paginationLinkClassName(disabled = false): string {
  return cn(
    "inline-flex items-center rounded-md border px-3 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2",
    disabled
      ? "cursor-not-allowed border-zinc-200 text-zinc-400"
      : "border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-50",
  );
}
