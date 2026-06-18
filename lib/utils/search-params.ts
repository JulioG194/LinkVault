import type { LinkSearchParams } from "@/lib/validations/search";

export function buildLinksListUrl(
  params: Partial<LinkSearchParams> & { page?: number },
): string {
  const search = new URLSearchParams();

  if (params.q) {
    search.set("q", params.q);
  }

  if (params.tags && params.tags.length > 0) {
    search.set("tags", params.tags.join(","));
  }

  if (params.page && params.page > 1) {
    search.set("page", String(params.page));
  }

  const query = search.toString();
  return query ? `/?${query}` : "/";
}
