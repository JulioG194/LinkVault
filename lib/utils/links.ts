function formatLinkDate(date: Date | string): string {
  const value = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
  }).format(value);
}

export function formatDisplayUrl(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname + parsed.pathname.replace(/\/$/, "");
  } catch {
    return url;
  }
}

export function getLinkTitle(
  title: string | null,
  url: string,
): string {
  if (title && title.trim().length > 0) {
    return title;
  }

  return formatDisplayUrl(url);
}

export { formatLinkDate };
