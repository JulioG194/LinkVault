import Link from "next/link";
import type { ClientCollectionListItem } from "@/lib/types/collections";

type CollectionCardProps = {
  collection: ClientCollectionListItem;
};

export function CollectionCard({ collection }: CollectionCardProps) {
  return (
    <article className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-zinc-900">
            <Link
              href={`/collections/${collection.id}`}
              className="rounded-sm hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
            >
              {collection.name}
            </Link>
          </h2>
          {collection.description ? (
            <p className="mt-2 line-clamp-2 text-sm text-zinc-600">
              {collection.description}
            </p>
          ) : null}
          <p className="mt-3 text-xs text-zinc-500">
            {collection.linkCount}{" "}
            {collection.linkCount === 1 ? "link" : "links"}
            {collection.isPublic ? " · Public" : " · Private"}
          </p>
        </div>
        {collection.isPublic ? (
          <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
            Public
          </span>
        ) : null}
      </div>
    </article>
  );
}
