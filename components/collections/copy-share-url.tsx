"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

type CopyShareUrlProps = {
  url: string;
};

export function CopyShareUrl({ url }: CopyShareUrlProps) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCopy() {
    setError(null);

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy to clipboard.");
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          readOnly
          value={url}
          className="block w-full rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-700"
          aria-label="Shareable collection URL"
        />
        <Button type="button" variant="secondary" onClick={handleCopy}>
          {copied ? "Copied" : "Copy link"}
        </Button>
      </div>
      {error ? (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
