import { describe, expect, it } from "vitest";
import { parseHtmlMetadata } from "@/lib/metadata/parse-html-metadata";

describe("parseHtmlMetadata", () => {
  it("extracts title and meta description", () => {
    const html = `<!doctype html>
      <html>
        <head>
          <title>Example &amp; Co</title>
          <meta name="description" content="A useful example site." />
        </head>
      </html>`;

    expect(parseHtmlMetadata(html)).toEqual({
      title: "Example & Co",
      description: "A useful example site.",
    });
  });

  it("falls back to Open Graph description", () => {
    const html = `
      <title>OG Page</title>
      <meta property="og:description" content="Shared preview text" />
    `;

    expect(parseHtmlMetadata(html)).toEqual({
      title: "OG Page",
      description: "Shared preview text",
    });
  });

  it("returns null fields when metadata is missing", () => {
    expect(parseHtmlMetadata("<html><body>hi</body></html>")).toEqual({
      title: null,
      description: null,
    });
  });
});
