import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { searchLinks } from "@/lib/queries/links";
import { listTagsForUser } from "@/lib/queries/tags";
import { toClientLink } from "@/lib/types/links";
import { linkSearchParamsSchema } from "@/lib/validations/search";
import { LinkCreateForm } from "@/components/links/link-create-form";
import { LinkFilters } from "@/components/links/link-filters";
import { LinksList } from "@/components/links/links-list";

export const metadata: Metadata = {
  title: "Your links",
};

type DashboardPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function FiltersFallback() {
  return (
    <div className="h-40 animate-pulse rounded-lg border border-zinc-200 bg-white" />
  );
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    redirect("/login");
  }

  const rawParams = await searchParams;
  const parsedFilters = linkSearchParamsSchema.safeParse({
    q: typeof rawParams.q === "string" ? rawParams.q : undefined,
    tags: typeof rawParams.tags === "string" ? rawParams.tags : undefined,
    page: typeof rawParams.page === "string" ? rawParams.page : undefined,
    pageSize:
      typeof rawParams.pageSize === "string" ? rawParams.pageSize : undefined,
  });

  const filters = parsedFilters.success
    ? parsedFilters.data
    : linkSearchParamsSchema.parse({});

  const [result, availableTags] = await Promise.all([
    searchLinks(userId, filters),
    listTagsForUser(userId),
  ]);

  const links = result.items.map(toClientLink);
  const hasActiveFilters = Boolean(filters.q) || Boolean(filters.tags?.length);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Your links
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Signed in as {session.user.email ?? session.user.name}
        </p>
      </div>

      <div className="space-y-8">
        <LinkCreateForm />

        <Suspense fallback={<FiltersFallback />}>
          <LinkFilters availableTags={availableTags} filters={filters} />
        </Suspense>

        <LinksList
          initialLinks={links}
          pagination={{
            page: result.page,
            pageSize: result.pageSize,
            total: result.total,
            totalPages: result.totalPages,
          }}
          filters={filters}
          hasActiveFilters={hasActiveFilters}
        />
      </div>
    </div>
  );
}
