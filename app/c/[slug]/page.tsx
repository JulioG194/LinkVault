import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCachedPublicCollection } from "@/lib/queries/public-collections";
import { getLinkTitle } from "@/lib/utils/links";

type PublicCollectionPageProps = {
  params: Promise<{ slug: string }>;
};

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: PublicCollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCachedPublicCollection(slug);

  if (!collection) {
    return { title: "Collection not found" };
  }

  return {
    title: collection.name,
    description: collection.description ?? `Shared link collection: ${collection.name}`,
    openGraph: {
      title: collection.name,
      description: collection.description ?? undefined,
      type: "website",
    },
  };
}

export default async function PublicCollectionPage({
  params,
}: PublicCollectionPageProps) {
  const { slug } = await params;
  const collection = await getCachedPublicCollection(slug);

  if (!collection) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
          <Link
            href="/"
            className="text-lg font-semibold text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
          >
            LinkVault
          </Link>
          <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Shared collection
          </span>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-3xl px-4 py-10">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
            {collection.name}
          </h1>
          {collection.description ? (
            <p className="text-base text-zinc-600">{collection.description}</p>
          ) : null}
        </div>

        {collection.links.length === 0 ? (
          <p className="mt-10 text-sm text-zinc-600">
            This collection does not have any links yet.
          </p>
        ) : (
          <ul className="mt-10 space-y-4">
            {collection.links.map((link) => {
              const title = getLinkTitle(link.title, link.url);

              return (
                <li
                  key={`${link.url}-${title}`}
                  className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm"
                >
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-lg font-medium text-zinc-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
                  >
                    {title}
                  </a>
                  {link.description ? (
                    <p className="mt-2 text-sm text-zinc-600">{link.description}</p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
