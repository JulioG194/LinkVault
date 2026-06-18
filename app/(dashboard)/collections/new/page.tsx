import type { Metadata } from "next";
import { CreateCollectionForm } from "@/components/collections/create-collection-form";

export const metadata: Metadata = {
  title: "New collection",
};

export default function NewCollectionPage() {
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          New collection
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Create a collection to group related links.
        </p>
      </div>

      <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
        <CreateCollectionForm />
      </div>
    </div>
  );
}
