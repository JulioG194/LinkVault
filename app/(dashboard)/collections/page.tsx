import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { listCollectionsForUser } from "@/lib/queries/collections";
import { toClientCollection } from "@/lib/types/collections";
import { CollectionCard } from "@/components/collections/collection-card";

export const metadata: Metadata = {
  title: "Collections",
};

export default async function CollectionsPage() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    redirect("/login");
  }

  const collections = (await listCollectionsForUser(userId)).map(
    toClientCollection,
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            Collections
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Group links and share them publicly.
          </p>
        </div>
        <Link
          href="/collections/new"
          className="inline-flex items-center justify-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
        >
          New collection
        </Link>
      </div>

      {collections.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-12 text-center">
          <p className="text-sm text-zinc-600">
            No collections yet. Create one to organize and share links.
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {collections.map((collection) => (
            <li key={collection.id}>
              <CollectionCard collection={collection} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
