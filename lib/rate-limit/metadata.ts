import "server-only";

const MAX_REQUESTS = 10;
const WINDOW_MS = 60_000;

const requestLog = new Map<string, number[]>();

/**
 * In-memory per-user rate limit for metadata fetches.
 * Resets on cold starts (serverless); sufficient for portfolio / single-instance dev.
 */
export function checkMetadataRateLimit(userId: string): boolean {
  const now = Date.now();
  const recent = (requestLog.get(userId) ?? []).filter(
    (timestamp) => now - timestamp < WINDOW_MS,
  );

  if (recent.length >= MAX_REQUESTS) {
    return false;
  }

  recent.push(now);
  requestLog.set(userId, recent);
  return true;
}

export function getMetadataRateLimitMessage(): string {
  return `Too many metadata requests. Try again in a minute (limit: ${MAX_REQUESTS}/min).`;
}
