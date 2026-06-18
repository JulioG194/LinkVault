import type { LinkMetadata } from "@/lib/validations/links";

const MAX_HTML_BYTES = 100_000;

function decodeHtmlEntities(value: string): string {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'");
}

function extractMetaContent(html: string, attr: "name" | "property", key: string) {
  const pattern = new RegExp(
    `<meta[^>]+${attr}=["']${key}["'][^>]+content=["']([^"']*)["'][^>]*>`,
    "i",
  );
  const reversePattern = new RegExp(
    `<meta[^>]+content=["']([^"']*)["'][^>]+${attr}=["']${key}["'][^>]*>`,
    "i",
  );

  const match = pattern.exec(html) ?? reversePattern.exec(html);
  if (!match?.[1]) {
    return null;
  }

  const content = decodeHtmlEntities(match[1].trim());
  return content.length > 0 ? content : null;
}

export function parseHtmlMetadata(html: string): LinkMetadata {
  const titleMatch = /<title[^>]*>([^<]*)<\/title>/i.exec(html);
  const title = titleMatch?.[1]
    ? decodeHtmlEntities(titleMatch[1].trim()) || null
    : null;

  const description =
    extractMetaContent(html, "name", "description") ??
    extractMetaContent(html, "property", "og:description") ??
    extractMetaContent(html, "name", "twitter:description");

  return { title, description };
}

export function truncateHtml(html: string): string {
  return html.slice(0, MAX_HTML_BYTES);
}
