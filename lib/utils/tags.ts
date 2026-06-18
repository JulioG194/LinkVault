const TAG_NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function normalizeTagName(raw: string): string {
  return raw.trim().toLowerCase();
}

export function parseTagsInput(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of raw.split(",")) {
    const normalized = normalizeTagName(part);
    if (!normalized || seen.has(normalized)) {
      continue;
    }
    seen.add(normalized);
    result.push(normalized);
  }

  return result;
}

export function isValidTagName(name: string): boolean {
  return TAG_NAME_PATTERN.test(name);
}

export function formatTagsForInput(tags: string[]): string {
  return tags.join(", ");
}
