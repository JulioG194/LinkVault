"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { UserTag } from "@/lib/types/tags";
import type { LinkSearchParams } from "@/lib/validations/search";
import { buildLinksListUrl } from "@/lib/utils/search-params";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TagBadges } from "@/components/links/tag-input";

type LinkFiltersProps = {
  availableTags: UserTag[];
  filters: LinkSearchParams;
};

export function LinkFilters({ availableTags, filters }: LinkFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState(filters.q ?? "");
  const [, startTransition] = useTransition();

  useEffect(() => {
    setQuery(filters.q ?? "");
  }, [filters.q]);

  const selectedTags = filters.tags ?? [];

  const navigate = useCallback(
    (next: Partial<LinkSearchParams>) => {
      const url = buildLinksListUrl({
        q: next.q ?? filters.q,
        tags: next.tags ?? filters.tags,
        page: next.page ?? 1,
        pageSize: filters.pageSize,
      });
      startTransition(() => {
        router.push(url);
      });
    },
    [filters.pageSize, filters.q, filters.tags, router],
  );

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate({ q: query.trim() || undefined, page: 1 });
  }

  function toggleTag(tag: string) {
    const nextTags = selectedTags.includes(tag)
      ? selectedTags.filter((name) => name !== tag)
      : [...selectedTags, tag];

    navigate({
      tags: nextTags.length > 0 ? nextTags : undefined,
      page: 1,
    });
  }

  function clearFilters() {
    setQuery("");
    startTransition(() => {
      router.push(pathname);
    });
  }

  const hasActiveFilters =
    Boolean(filters.q) || (filters.tags && filters.tags.length > 0);

  return (
    <section
      aria-labelledby="filters-heading"
      className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id="filters-heading" className="text-lg font-semibold text-zinc-900">
          Search & filter
        </h2>
        {hasActiveFilters ? (
          <Button type="button" variant="ghost" onClick={clearFilters}>
            Clear filters
          </Button>
        ) : null}
      </div>

      <form onSubmit={handleSearchSubmit} className="mt-4 space-y-2">
        <Label htmlFor="search-query">Search links</Label>
        <div className="flex gap-2">
          <Input
            id="search-query"
            name="q"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search title, description, or URL"
            className="flex-1"
          />
          <Button type="submit">Search</Button>
        </div>
      </form>

      {availableTags.length > 0 ? (
        <div className="mt-6">
          <p className="mb-2 text-sm font-medium text-zinc-700">Filter by tag</p>
          <TagBadges
            tags={availableTags.map((tag) => tag.name)}
            selectedTags={selectedTags}
            onTagClick={toggleTag}
          />
          {selectedTags.length > 1 ? (
            <p className="mt-2 text-xs text-zinc-500">
              Showing links that match all selected tags.
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
