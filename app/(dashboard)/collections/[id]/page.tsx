import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  getCollectionByIdForUser,
  listAvailableLinksForCollection,
} from "@/lib/queries/collections";
import { toClientCollectionDetail } from "@/lib/types/collections";
import { CollectionLinksManager } from "@/components/collections/collection-links-manager";
import { CollectionSettingsForm } from "@/components/collections/collection-settings-form";

type CollectionDetailPageProps = {
  params: Promise<{ id: string }>;
};

function getShareUrl(slug: string): string | null {
  const baseUrl = process.env.AUTH_URL ?? process.env.VERCEL_URL;
  if (!baseUrl) {
    return null;
  }

  const origin = baseUrl.startsWith("http") ? baseUrl : `https://${baseUrl}`;
  return `${origin.replace(/\/$/, "")}/c/${slug}`;
}

export async function generateMetadata({
  params,
}: CollectionDetailPageProps): Promise<Metadata> {
  const session = await auth();
  const userId = session?.user?.id;
  const { id } = await params;

  if (!userId) {
    return { title: "Collection" };
  }

  const collection = await getCollectionByIdForUser(id, userId);
  return {
    title: collection?.name ?? "Collection",
  };
}

export default async function CollectionDetailPage({
  params,
}: CollectionDetailPageProps) {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    redirect("/login");
  }

  const { id } = await params;
  const collection = await getCollectionByIdForUser(id, userId);

  if (!collection) {
    notFound();
  }

  const [availableLinks, clientCollection] = await Promise.all([
    listAvailableLinksForCollection(userId, id),
    Promise.resolve(toClientCollectionDetail(collection)),
  ]);

  const shareUrl = collection.isPublic ? getShareUrl(collection.slug) : null;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Link
          href="/collections"
          className="text-sm text-zinc-600 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2"
        >
          ← Back to collections
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          {collection.name}
        </h1>
        {collection.description ? (
          <p className="text-sm text-zinc-600">{collection.description}</p>
        ) : null}
      </div>

      <CollectionSettingsForm
        collection={clientCollection}
        shareUrl={shareUrl}
      />

      <CollectionLinksManager
        collection={clientCollection}
        availableLinks={availableLinks}
      />
    </div>
  );
}
