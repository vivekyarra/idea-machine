/**
 * Lightweight in-memory sliding-window rate limiter.
 * Scoped per server instance (fine for Vercel Hobby / local dev).
 */

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  /** Requests remaining in the current window. */
  remaining: number;
  /** Epoch ms when the oldest request in the window resets. */
  resetAt: number;
  /** Seconds until the caller may retry (0 when allowed). */
  retryAfterSeconds: number;
}

const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const DEFAULT_MAX = 20;

interface Bucket {
  /** Timestamps (epoch ms) of requests within the window. */
  hits: number[];
}

interface RateLimitStore {
  buckets: Map<string, Bucket>;
  lastPrune: number;
}

// Persist across hot reloads in dev and across module re-evaluations.
const globalStore = globalThis as unknown as { __moondeckRateLimit?: RateLimitStore };
const store: RateLimitStore =
  globalStore.__moondeckRateLimit ?? (globalStore.__moondeckRateLimit = { buckets: new Map(), lastPrune: 0 });

function getLimit(): number {
  const parsed = Number.parseInt(process.env.RATE_LIMIT_MAX ?? "", 10);
  if (Number.isFinite(parsed) && parsed > 0) return parsed;
  return DEFAULT_MAX;
}

function prune(now: number) {
  if (now - store.lastPrune < 5 * 60 * 1000 && store.buckets.size < 500) return;
  store.lastPrune = now;
  const cutoff = now - WINDOW_MS;
  for (const [key, bucket] of store.buckets) {
    bucket.hits = bucket.hits.filter((t) => t > cutoff);
    if (bucket.hits.length === 0) store.buckets.delete(key);
  }
}

export function checkRateLimit(identifier: string, now: number = Date.now()): RateLimitResult {
  const limit = getLimit();
  prune(now);
  const key = identifier || "anonymous";
  const cutoff = now - WINDOW_MS;

  let bucket = store.buckets.get(key);
  if (!bucket) {
    bucket = { hits: [] };
    store.buckets.set(key, bucket);
  }

  // Drop hits outside the sliding window.
  bucket.hits = bucket.hits.filter((t) => t > cutoff);

  if (bucket.hits.length >= limit) {
    const oldest = bucket.hits[0];
    const resetAt = oldest + WINDOW_MS;
    const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000));
    return { allowed: false, limit, remaining: 0, resetAt, retryAfterSeconds };
  }

  bucket.hits.push(now);
  const remaining = Math.max(0, limit - bucket.hits.length);
  const resetAt = bucket.hits[0] + WINDOW_MS;
  return { allowed: true, limit, remaining, resetAt, retryAfterSeconds: 0 };
}

/** Test helper — clears all buckets. */
export function resetRateLimitStore(): void {
  store.buckets.clear();
  store.lastPrune = 0;
}
