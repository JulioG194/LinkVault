import "server-only";

import { isSafeFetchUrl, parseHttpUrl } from "@/lib/metadata/is-safe-url";
import {
  parseHtmlMetadata,
  truncateHtml,
} from "@/lib/metadata/parse-html-metadata";
import type { LinkMetadata } from "@/lib/validations/links";

const FETCH_TIMEOUT_MS = 5_000;
const MAX_REDIRECTS = 3;
const USER_AGENT = "LinkVault/1.0 (+https://github.com/linkvault)";

export type FetchMetadataResult =
  | { ok: true; data: LinkMetadata }
  | { ok: false; error: string };

async function readResponseBody(response: Response): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) {
    return "";
  }

  const decoder = new TextDecoder();
  let html = "";
  let bytesRead = 0;

  while (bytesRead < 100_000) {
    const { done, value } = await reader.read();
    if (done || !value) {
      break;
    }

    bytesRead += value.byteLength;
    html += decoder.decode(value, { stream: true });
  }

  reader.cancel().catch(() => undefined);
  return truncateHtml(html);
}

async function fetchWithRedirects(startUrl: URL): Promise<FetchMetadataResult> {
  let currentUrl = startUrl;

  for (let redirectCount = 0; redirectCount <= MAX_REDIRECTS; redirectCount += 1) {
    if (!isSafeFetchUrl(currentUrl)) {
      return { ok: false, error: "URL is not allowed." };
    }

    let response: Response;
    try {
      response = await fetch(currentUrl, {
        method: "GET",
        redirect: "manual",
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        headers: {
          Accept: "text/html,application/xhtml+xml",
          "User-Agent": USER_AGENT,
        },
      });
    } catch {
      return {
        ok: false,
        error: "Could not reach that URL. Check the address and try again.",
      };
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) {
        return { ok: false, error: "Redirect response missing a location header." };
      }

      const nextUrl = parseHttpUrl(new URL(location, currentUrl).href);
      if (!nextUrl) {
        return { ok: false, error: "Invalid redirect URL." };
      }

      currentUrl = nextUrl;
      continue;
    }

    if (!response.ok) {
      return {
        ok: false,
        error: `The site responded with status ${response.status}.`,
      };
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html") && !contentType.includes("application/xhtml")) {
      return {
        ok: false,
        error: "URL did not return an HTML page.",
      };
    }

    const html = await readResponseBody(response);
    return { ok: true, data: parseHtmlMetadata(html) };
  }

  return { ok: false, error: "Too many redirects." };
}

export async function fetchUrlMetadata(url: string): Promise<FetchMetadataResult> {
  const parsed = parseHttpUrl(url);
  if (!parsed) {
    return { ok: false, error: "Enter a valid URL." };
  }

  if (!isSafeFetchUrl(parsed)) {
    return { ok: false, error: "URL is not allowed." };
  }

  return fetchWithRedirects(parsed);
}
