export interface CacheEntry<T> {
  value: T;
  cachedAt: number;
  lastRefreshAt: number;
}

export interface CacheResult<T> {
  data: T;
  cached: boolean;
  stale: boolean;
  staleReason?: string;
  cachedAt: number;
  durationMs: number;
}

export interface SwrOptions {
  ttlMs: number;
  staleWhileRevalidateMs: number;
  forceRefresh?: boolean;
  refreshCooldownMs?: number;
}

const MAX_KEYS = 100;
const store = new Map<string, CacheEntry<any>>();
const inFlight = new Map<string, Promise<any>>();

function evictIfNeeded() {
  if (store.size < MAX_KEYS) return;
  const oldestKey = store.keys().next().value;
  if (oldestKey !== undefined) {
    store.delete(oldestKey);
  }
}

export async function getOrSetSwr<T>(
  key: string,
  fetcher: () => Promise<T>,
  opts: SwrOptions
): Promise<CacheResult<T>> {
  const start = Date.now();
  const now = Date.now();
  const existing = store.get(key) as CacheEntry<T> | undefined;
  const cooldownMs = opts.refreshCooldownMs ?? 30_000;

  const canForceRefresh =
    Boolean(opts.forceRefresh) &&
    (!existing || now - existing.lastRefreshAt >= cooldownMs);

  if (existing && !canForceRefresh) {
    const age = now - existing.cachedAt;
    if (age < opts.ttlMs) {
      return {
        data: existing.value,
        cached: true,
        stale: false,
        cachedAt: existing.cachedAt,
        durationMs: Date.now() - start
      };
    }

    if (age < opts.ttlMs + opts.staleWhileRevalidateMs) {
      // Trigger background revalidation (single-flight)
      if (!inFlight.has(key)) {
        const bgPromise = fetcher()
          .then((fresh) => {
            evictIfNeeded();
            store.set(key, { value: fresh, cachedAt: Date.now(), lastRefreshAt: Date.now() });
            return fresh;
          })
          .catch((err) => {
            console.error(`[serverCache] Background revalidation failed for "${key}":`, err?.message || err);
          })
          .finally(() => {
            inFlight.delete(key);
          });
        inFlight.set(key, bgPromise);
      }

      return {
        data: existing.value,
        cached: true,
        stale: true,
        staleReason: 'revalidating_in_background',
        cachedAt: existing.cachedAt,
        durationMs: Date.now() - start
      };
    }
  }

  // Single-flight deduplication for foreground fetch
  let pending = inFlight.get(key) as Promise<T> | undefined;
  if (!pending) {
    pending = fetcher()
      .then((fresh) => {
        evictIfNeeded();
        store.set(key, { value: fresh, cachedAt: Date.now(), lastRefreshAt: Date.now() });
        return fresh;
      })
      .finally(() => {
        inFlight.delete(key);
      });
    inFlight.set(key, pending);
  }

  try {
    const fresh = await pending;
    return {
      data: fresh,
      cached: false,
      stale: false,
      cachedAt: Date.now(),
      durationMs: Date.now() - start
    };
  } catch (err: any) {
    if (existing) {
      console.error(`[serverCache] Fetch failed for "${key}", serving stale:`, err?.message || err);
      return {
        data: existing.value,
        cached: true,
        stale: true,
        staleReason: err?.message ? String(err.message).slice(0, 120) : 'fetch_error',
        cachedAt: existing.cachedAt,
        durationMs: Date.now() - start
      };
    }
    throw err;
  }
}

export function clearServerCache(key?: string) {
  if (key) {
    store.delete(key);
    inFlight.delete(key);
  } else {
    store.clear();
    inFlight.clear();
  }
}

